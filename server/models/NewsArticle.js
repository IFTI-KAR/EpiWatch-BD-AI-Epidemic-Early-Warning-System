const mongoose = require('mongoose');

const newsArticleSchema = new mongoose.Schema({
  headline: { type: String, required: true },
  headlineBn: { type: String },
  sourceName: { type: String, required: true },
  sourceUrl: { type: String },
  language: { type: String, enum: ['bn', 'en', 'mixed'], default: 'en' },
  publishedAt: { type: Date, required: true, default: Date.now },
  nlpCategory: {
    type: String,
    enum: ['WATERBORNE_SIGNAL', 'DENGUE_SIGNAL', 'RESPIRATORY_SIGNAL', 'GENERAL_HEALTH', 'NO_SIGNAL'],
    default: 'NO_SIGNAL'
  },
  confidence: { type: Number, min: 0, max: 1, default: 0 },
  matchedKeywords: [String],
  districtTag: { type: String },             // district name if geo-tagged
  districtId: { type: mongoose.Schema.Types.ObjectId, ref: 'District' }
}, { timestamps: true });

newsArticleSchema.index({ nlpCategory: 1, publishedAt: -1 });
newsArticleSchema.index({ districtId: 1, publishedAt: -1 });

module.exports = mongoose.model('NewsArticle', newsArticleSchema);
