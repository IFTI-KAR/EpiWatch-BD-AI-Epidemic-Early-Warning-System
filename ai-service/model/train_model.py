"""
Train a RandomForestRegressor on synthetic Bangladesh climate + disease data.
Features: avg_temp, rainfall_mm, water_level_m, humidity, month
Target:   risk_score (0-100, representing cholera/dengue outbreak likelihood)
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import joblib
import os

RANDOM_STATE = 42
np.random.seed(RANDOM_STATE)
N_SAMPLES = 5000

def generate_synthetic_data(n=N_SAMPLES):
    """
    Generate synthetic historical weather + disease data for Bangladesh.
    Encodes known epidemiological relationships:
      - Cholera/diarrhea spikes in monsoon (June-September) with high rainfall + flooding
      - Dengue peaks in post-monsoon (Sept-Nov) with stagnant water + humidity
      - Cold months (Dec-Feb) have lower waterborne risk
    """
    months = np.random.randint(1, 13, n)

    # Seasonal temperature pattern (Bangladesh)
    base_temp = 20 + 10 * np.sin((months - 3) * np.pi / 6)
    avg_temp = base_temp + np.random.normal(0, 2, n)

    # Monsoon rainfall profile (June-Sept peaks)
    monsoon_mask = (months >= 6) & (months <= 9)
    rainfall_mm = np.where(
        monsoon_mask,
        np.random.gamma(shape=3, scale=80, size=n),
        np.random.gamma(shape=1, scale=15, size=n)
    )

    # Water level correlated with rainfall
    water_level_m = (
        2.0 +
        0.015 * rainfall_mm +
        np.random.normal(0, 0.3, n)
    ).clip(0.5, 10.0)

    # Humidity
    humidity = np.where(
        monsoon_mask,
        np.random.uniform(75, 95, n),
        np.random.uniform(50, 75, n)
    )

    # --- Risk Score Calculation (domain-encoded) ---
    # Waterborne disease risk (cholera, typhoid)
    waterborne_risk = (
        0.25 * (rainfall_mm / 240).clip(0, 1) * 100 +
        0.20 * (water_level_m / 10.0) * 100 +
        0.10 * (humidity / 100) * 100
    )

    # Dengue risk — post-monsoon stagnant water + heat
    dengue_season = ((months >= 8) & (months <= 11)).astype(float)
    dengue_risk = (
        dengue_season * (
            0.15 * (avg_temp - 20).clip(0, 15) / 15 * 100 +
            0.10 * (humidity / 100) * 100
        )
    )

    # Combine into single risk score
    risk_score = (waterborne_risk + dengue_risk).clip(0, 100)
    risk_score += np.random.normal(0, 3, n)  # slight noise
    risk_score = risk_score.clip(0, 100)

    df = pd.DataFrame({
        'avg_temp': avg_temp,
        'rainfall_mm': rainfall_mm,
        'water_level_m': water_level_m,
        'humidity': humidity,
        'month': months,
        'risk_score': risk_score
    })
    return df


def train_and_save():
    print("Generating synthetic training data...")
    df = generate_synthetic_data()

    X = df[['avg_temp', 'rainfall_mm', 'water_level_m', 'humidity', 'month']]
    y = df['risk_score']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    print(f"Training on {len(X_train)} samples...")
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=12,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=RANDOM_STATE,
        n_jobs=-1
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    print(f"Test MAE: {mae:.2f} (out of 100 scale)")

    # Feature importances
    features = X.columns.tolist()
    importances = model.feature_importances_
    for feat, imp in sorted(zip(features, importances), key=lambda x: -x[1]):
        print(f"  {feat}: {imp:.3f}")

    os.makedirs(os.path.dirname(__file__), exist_ok=True)
    model_path = os.path.join(os.path.dirname(__file__), 'risk_model.pkl')
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")
    return model


if __name__ == '__main__':
    train_and_save()
