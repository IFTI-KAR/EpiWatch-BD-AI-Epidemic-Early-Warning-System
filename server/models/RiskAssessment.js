const mongoose = require('mongoose');

const riskAssessmentSchema = new mongoose.Schema({
  districtId: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
  districtName: { type: String },
  date: { type: Date, required: true, default: Date.now },
  riskScore: { type: Number, required: true, min: 0, max: 100 },
  riskLevel: { type: String, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
  inputs: {
    avg_temp: Number,
    rainfall_mm: Number,
    water_level_m: Number,
    humidity: Number,
    month: Number
  },
  source: {
    type: String,
    enum: ['ai-prediction', 'manual', 'seed'],
    default: 'ai-prediction'
  }
}, { timestamps: true });

riskAssessmentSchema.index({ districtId: 1, date: -1 });

module.exports = mongoose.model('RiskAssessment', riskAssessmentSchema);
