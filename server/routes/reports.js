const express = require('express');
const District = require('../models/District');
const NewsArticle = require('../models/NewsArticle');
const { analyzeNews } = require('../services/aiService');
const { updateDistrictRisk } = require('../services/riskEngine');

const router = express.Router();

/**
 * POST /api/reports — accept a citizen / SmartCity report
 * Body: { type, districtId, description, location?, reporterPhone? }
 * Types: 'waterlogging' | 'mosquito_breeding' | 'disease_case' | 'other'
 */
router.post('/', async (req, res, next) => {
  try {
    const { type, districtId, description, location, reporterPhone } = req.body;
    if (!type || !districtId || !description) {
      return res.status(400).json({ error: 'type, districtId, and description are required' });
    }

    const district = await District.findById(districtId);
    if (!district) return res.status(404).json({ error: 'District not found' });

    // Run NLP on the description
    const nlpResult = await analyzeNews(description);

    // Store as a NewsArticle with 'citizen-report' source
    const article = await NewsArticle.create({
      headline: description,
      sourceName: 'Citizen Report',
      language: 'en',
      publishedAt: new Date(),
      nlpCategory: nlpResult.category,
      confidence: nlpResult.confidence,
      matchedKeywords: nlpResult.matched_keywords || [],
      districtTag: district.name,
      districtId: district._id
    });

    // Trigger immediate risk recalculation for the affected district
    const io = req.app.get('io');
    updateDistrictRisk(district, io).catch(console.error); // async, non-blocking

    res.status(201).json({
      message: 'Report received. Risk assessment triggered.',
      reportId: article._id,
      nlpCategory: nlpResult.category,
      districtName: district.name
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports — list recent citizen reports (= news articles from citizen sources)
router.get('/', async (req, res, next) => {
  try {
    const reports = await NewsArticle.find({ sourceName: 'Citizen Report' })
      .sort({ publishedAt: -1 })
      .limit(50)
      .lean();
    res.json(reports);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
