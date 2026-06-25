const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  districtId: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
  districtName: { type: String },
  riskScore: { type: Number, required: true },
  riskLevel: { type: String, enum: ['MODERATE', 'HIGH', 'CRITICAL'] },
  triggeredAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved'],
    default: 'active'
  },
  channel: {
    type: String,
    enum: ['dashboard', 'sms', 'email', 'all'],
    default: 'dashboard'
  },
  message: { type: String, required: true },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  acknowledgedAt: { type: Date }
}, { timestamps: true });

alertSchema.index({ districtId: 1, triggeredAt: -1 });
alertSchema.index({ status: 1 });

module.exports = mongoose.model('Alert', alertSchema);
