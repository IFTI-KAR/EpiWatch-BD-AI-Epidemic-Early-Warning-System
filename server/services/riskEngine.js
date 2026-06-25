/**
 * Risk engine — orchestrates weather fetch → AI predict → risk score update → alert check.
 */
const { getWeather } = require('./weatherService');
const { predictRisk } = require('./aiService');
const District = require('../models/District');
const RiskAssessment = require('../models/RiskAssessment');
const { checkAndFireAlert } = require('./alertEngine');

function scoreToLevel(score) {
  if (score >= 75) return 'CRITICAL';
  if (score >= 50) return 'HIGH';
  if (score >= 25) return 'MODERATE';
  return 'LOW';
}

/**
 * Update the risk score for one district.
 * @param {Object} district - Mongoose District document
 * @param {Object} io       - Socket.io server (for live push)
 */
async function updateDistrictRisk(district, io) {
  try {
    const [lng, lat] = district.geoCentroid?.coordinates || [90.4, 23.7];
    const weather = await getWeather(district.name, lat, lng);
    const prediction = await predictRisk(weather);

    const riskScore = prediction.risk_score;
    const riskLevel = scoreToLevel(riskScore);

    // Persist assessment
    const assessment = await RiskAssessment.create({
      districtId: district._id,
      districtName: district.name,
      date: new Date(),
      riskScore,
      riskLevel,
      inputs: weather,
      source: 'ai-prediction'
    });

    // Update district summary
    await District.findByIdAndUpdate(district._id, { currentRiskScore: riskScore, riskLevel, lastUpdated: new Date() });

    // Check if alert should fire
    await checkAndFireAlert(district, riskScore, riskLevel, io);

    return assessment;
  } catch (err) {
    console.error(`[RiskEngine] Failed for ${district.name}:`, err.message);
  }
}

/**
 * Run risk update for all districts (batch job).
 */
async function updateAllDistrictsRisk(io) {
  const districts = await District.find({});
  console.log(`[RiskEngine] Updating ${districts.length} districts...`);
  for (const d of districts) {
    await updateDistrictRisk(d, io);
  }
  console.log('[RiskEngine] All districts updated');
}

module.exports = { updateDistrictRisk, updateAllDistrictsRisk };
