const mongoose = require('mongoose');

const districtSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameBn: { type: String },                    // Bangla name
  division: { type: String, required: true },
  divisionBn: { type: String },
  population: { type: Number },
  area_km2: { type: Number },
  geoCentroid: {
    type: { type: String, default: 'Point' },
    coordinates: [Number]                       // [lng, lat]
  },
  geoBoundary: { type: Object },               // GeoJSON polygon (optional)
  currentRiskScore: { type: Number, default: 0, min: 0, max: 100 },
  riskLevel: {
    type: String,
    enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    default: 'LOW'
  },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

districtSchema.index({ geoCentroid: '2dsphere' });

module.exports = mongoose.model('District', districtSchema);
