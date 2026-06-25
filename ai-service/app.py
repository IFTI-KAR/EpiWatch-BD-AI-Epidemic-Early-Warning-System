"""
EpiWatch BD — Python AI Microservice
Flask app exposing:
  POST /predict        — RandomForest risk score prediction
  POST /analyze-news   — Bangla/English headline NLP classification
  GET  /health         — liveness probe
"""

import os
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from nlp.classifier import classify

load_dotenv()

app = Flask(__name__)
CORS(app, origins=os.getenv("ALLOWED_ORIGINS", "*"))

# ---------------------------------------------------------------------------
# Model loading
# ---------------------------------------------------------------------------
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model", "risk_model.pkl")
_model = None


def get_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"Model not found at {MODEL_PATH}. "
                "Run: python model/train_model.py"
            )
        _model = joblib.load(MODEL_PATH)
    return _model


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/health", methods=["GET"])
def health():
    model_loaded = os.path.exists(MODEL_PATH)
    return jsonify({
        "status": "ok",
        "model_loaded": model_loaded,
        "service": "EpiWatch BD AI Microservice",
        "version": "1.0.0"
    })


@app.route("/predict", methods=["POST"])
def predict():
    """
    Input JSON:
      {
        "avg_temp":       float,   # °C, e.g. 32.5
        "rainfall_mm":    float,   # mm, e.g. 120.0
        "water_level_m":  float,   # metres, e.g. 4.2
        "humidity":       float,   # %, e.g. 85.0
        "month":          int      # 1-12
      }
    Output JSON:
      {
        "risk_score":     float,   # 0-100
        "risk_level":     str,     # LOW / MODERATE / HIGH / CRITICAL
        "inputs":         dict,    # echoed back
        "model":          str
      }
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "JSON body required"}), 400

    required = ["avg_temp", "rainfall_mm", "water_level_m", "humidity", "month"]
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 422

    try:
        features = np.array([[
            float(data["avg_temp"]),
            float(data["rainfall_mm"]),
            float(data["water_level_m"]),
            float(data["humidity"]),
            int(data["month"])
        ]])
    except (ValueError, TypeError) as e:
        return jsonify({"error": f"Invalid input values: {e}"}), 422

    model = get_model()
    raw_score = float(model.predict(features)[0])
    risk_score = round(max(0.0, min(100.0, raw_score)), 2)

    if risk_score >= 75:
        risk_level = "CRITICAL"
    elif risk_score >= 50:
        risk_level = "HIGH"
    elif risk_score >= 25:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"

    return jsonify({
        "risk_score": risk_score,
        "risk_level": risk_level,
        "inputs": data,
        "model": "RandomForestRegressor-v1"
    })


@app.route("/analyze-news", methods=["POST"])
def analyze_news():
    """
    Input JSON:
      { "headline": "ঢাকায় ডায়রিয়া বাড়ছে" }
    Output JSON:
      {
        "category":         str,
        "confidence":       float,
        "matched_keywords": list,
        "model":            str
      }
    """
    data = request.get_json(silent=True)
    if not data or "headline" not in data:
        return jsonify({"error": "JSON with 'headline' field required"}), 400

    headline = str(data["headline"]).strip()
    if not headline:
        return jsonify({"error": "headline cannot be empty"}), 422

    result = classify(headline)
    return jsonify(result)


# ---------------------------------------------------------------------------
# Batch endpoint — useful for seeding / bulk processing
# ---------------------------------------------------------------------------
@app.route("/analyze-news/batch", methods=["POST"])
def analyze_news_batch():
    """
    Input JSON: { "headlines": ["...", "..."] }
    Output JSON: { "results": [ {category, confidence, ...}, ... ] }
    """
    data = request.get_json(silent=True)
    if not data or "headlines" not in data:
        return jsonify({"error": "JSON with 'headlines' array required"}), 400

    headlines = data["headlines"]
    if not isinstance(headlines, list) or len(headlines) > 100:
        return jsonify({"error": "headlines must be an array of ≤100 items"}), 422

    results = [classify(h) for h in headlines]
    return jsonify({"results": results})


# ---------------------------------------------------------------------------
# Error handlers
# ---------------------------------------------------------------------------
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error", "detail": str(e)}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    print(f"EpiWatch BD AI service starting on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=debug)
