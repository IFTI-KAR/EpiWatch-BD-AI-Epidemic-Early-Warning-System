const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameBn: { type: String },
  districtId: { type: mongoose.Schema.Types.ObjectId, ref: 'District', required: true },
  districtName: { type: String },
  type: {
    type: String,
    enum: ['government', 'private', 'NGO', 'field'],
    default: 'government'
  },
  capacityTotal: { type: Number, required: true },
  capacityAvailable: { type: Number, required: true },
  icuTotal: { type: Number, default: 0 },
  icuAvailable: { type: Number, default: 0 },
  ambulances: { type: Number, default: 0 },
  contactPhone: { type: String },
  lastUpdated: { type: Date, default: Date.now },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number]           // [lng, lat]
  }
}, { timestamps: true });

hospitalSchema.index({ districtId: 1 });
hospitalSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Hospital', hospitalSchema);
