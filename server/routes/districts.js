const express = require('express');
const District = require('../models/District');
const RiskAssessment = require('../models/RiskAssessment');
const { protect } = require('../middleware/auth');
const { updateDistrictRisk } = require('../services/riskEngine');

const router = express.Router();
const CACHE_TTL = 60; // seconds

// GET /api/districts — all districts with current risk
router.get('/', async (req, res, next) => {
  try {
    const cache = req.app.get('cache');
    const cacheKey = 'districts:all';
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);

    const districts = await District.find({}).sort({ currentRiskScore: -1 }).lean();
    await cache.set(cacheKey, districts, CACHE_TTL);
    res.json(districts);
  } catch (err) {
    next(err);
  }
});

// GET /api/district/:id/risk — detail + historical for one district
router.get('/:id/risk', async (req, res, next) => {
  try {
    const { id } = req.params;
    const cache = req.app.get('cache');
    const cacheKey = `district:${id}:risk`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json(cached);

    const district = await District.findById(id).lean();
    if (!district) return res.status(404).json({ error: 'District not found' });

    // Last 30 days of assessments
    const history = await RiskAssessment.find({ districtId: id })
      .sort({ date: -1 })
      .limit(30)
      .lean();

    const payload = { district, history };
    await cache.set(cacheKey, payload, CACHE_TTL);
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// POST /api/districts/:id/refresh — manually trigger risk recalculation (protected)
router.post('/:id/refresh', protect, async (req, res, next) => {
  try {
    const district = await District.findById(req.params.id);
    if (!district) return res.status(404).json({ error: 'District not found' });
    const io = req.app.get('io');
    const assessment = await updateDistrictRisk(district, io);
    // Invalidate cache
    const cache = req.app.get('cache');
    await cache.del('districts:all');
    await cache.del(`district:${req.params.id}:risk`);
    res.json({ message: 'Risk updated', assessment });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
