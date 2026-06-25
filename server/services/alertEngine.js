/**
 * Alert engine — fires an alert when a district's risk crosses the threshold.
 * Pushes real-time notification via Socket.io.
 */
const Alert = require('../models/Alert');

const THRESHOLD = parseInt(process.env.ALERT_THRESHOLD || '65', 10);

function buildMessage(districtName, riskScore, riskLevel) {
  const templates = {
    CRITICAL: `🚨 CRITICAL: ${districtName} has reached a risk score of ${riskScore.toFixed(0)}/100. Immediate intervention required.`,
    HIGH: `⚠️ HIGH RISK: ${districtName} risk score is ${riskScore.toFixed(0)}/100. Activate district response protocol.`,
    MODERATE: `📋 MODERATE RISK: ${districtName} risk score is ${riskScore.toFixed(0)}/100. Monitor closely.`
  };
  return templates[riskLevel] || `Risk update for ${districtName}: ${riskScore.toFixed(0)}/100`;
}

async function checkAndFireAlert(district, riskScore, riskLevel, io) {
  if (riskScore < THRESHOLD) return null;

  // Avoid duplicate alerts within 6 hours for the same district
  const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
  const recent = await Alert.findOne({
    districtId: district._id,
    triggeredAt: { $gte: sixHoursAgo },
    status: { $in: ['active', 'acknowledged'] }
  });
  if (recent) return null;

  const alert = await Alert.create({
    districtId: district._id,
    districtName: district.name,
    riskScore,
    riskLevel,
    message: buildMessage(district.name, riskScore, riskLevel),
    channel: 'dashboard'
  });

  // Push to connected clients
  if (io) {
    io.emit('new-alert', {
      alertId: alert._id,
      districtId: district._id,
      districtName: district.name,
      riskScore,
      riskLevel,
      message: alert.message,
      triggeredAt: alert.triggeredAt
    });
  }

  console.log(`[AlertEngine] Alert fired for ${district.name} — ${riskLevel} (${riskScore.toFixed(1)})`);
  return alert;
}

module.exports = { checkAndFireAlert };
