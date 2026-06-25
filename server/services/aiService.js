/**
 * AI Service client — calls Python Flask microservice.
 * Falls back to mock responses when AI_SERVICE_URL is unreachable.
 */
const axios = require('axios');

const AI_BASE = process.env.AI_SERVICE_URL || 'http://localhost:5001';
const TIMEOUT_MS = 8000;

function scoreToLevel(score) {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MODERATE';
  return 'LOW';
}

// Mock fallback for /predict
function mockPredict(inputs) {
  const { avg_temp = 28, rainfall_mm = 50, water_level_m = 2, humidity = 70, month = 6 } = inputs;
  const monsoon = month >= 6 && month <= 9;
  const base = monsoon ? 45 : 20;
  const score = Math.min(100, Math.max(0,
    base +
    (rainfall_mm / 10) +
    (water_level_m * 2) +
    (humidity / 10) +
    (avg_temp - 20) * 0.5 +
    Math.random() * 5
  ));
  return { risk_score: Math.round(score * 10) / 10, risk_level: scoreToLevel(score), model: 'mock' };
}

// Mock fallback for /analyze-news
function mockAnalyzeNews(headline) {
  const h = headline.toLowerCase();
  if (/cholera|diarrhea|typhoid|কলেরা|ডায়রিয়া/.test(h))
    return { category: 'WATERBORNE_SIGNAL', confidence: 0.82, model: 'rule-based-mock' };
  if (/dengue|ডেঙ্গু|mosquito/.test(h))
    return { category: 'DENGUE_SIGNAL', confidence: 0.78, model: 'rule-based-mock' };
  if (/pneumonia|respiratory|ইনফ্লুয়েঞ্জা/.test(h))
    return { category: 'RESPIRATORY_SIGNAL', confidence: 0.70, model: 'rule-based-mock' };
  if (/outbreak|health|disease|hospital|epidemic/.test(h))
    return { category: 'GENERAL_HEALTH', confidence: 0.55, model: 'rule-based-mock' };
  return { category: 'NO_SIGNAL', confidence: 0.0, model: 'rule-based-mock' };
}

async function predictRisk(inputs) {
  try {
    const { data } = await axios.post(`${AI_BASE}/predict`, inputs, { timeout: TIMEOUT_MS });
    return data;
  } catch (err) {
    console.warn('[AI] /predict unavailable, using mock:', err.message);
    return mockPredict(inputs);
  }
}

async function analyzeNews(headline) {
  try {
    const { data } = await axios.post(
      `${AI_BASE}/analyze-news`,
      { headline },
      { timeout: TIMEOUT_MS }
    );
    return data;
  } catch (err) {
    console.warn('[AI] /analyze-news unavailable, using mock:', err.message);
    return mockAnalyzeNews(headline);
  }
}

module.exports = { predictRisk, analyzeNews };
