const express = require('express');
const Hospital = require('../models/Hospital');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/hospitals — all hospitals with capacity
router.get('/', async (req, res, next) => {
  try {
    const { districtId, type } = req.query;
    const filter = {};
    if (districtId) filter.districtId = districtId;
    if (type) filter.type = type;

    const hospitals = await Hospital.find(filter)
      .populate('districtId', 'name division')
      .sort({ capacityAvailable: -1 })
      .lean();

    // Compute utilization %
    const enriched = hospitals.map((h) => ({
      ...h,
      utilizationPct: h.capacityTotal > 0
        ? Math.round(((h.capacityTotal - h.capacityAvailable) / h.capacityTotal) * 100)
        : 0
    }));

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

// GET /api/hospitals/:id
router.get('/:id', async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id)
      .populate('districtId', 'name division currentRiskScore')
      .lean();
    if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
    res.json(hospital);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/hospitals/:id/capacity — update available beds (admin only)
router.patch(
  '/:id/capacity',
  protect,
  restrictTo('health_official', 'city_admin'),
  async (req, res, next) => {
    try {
      const { capacityAvailable, icuAvailable } = req.body;
      const update = { lastUpdated: new Date() };
      if (capacityAvailable !== undefined) update.capacityAvailable = capacityAvailable;
      if (icuAvailable !== undefined) update.icuAvailable = icuAvailable;

      const hospital = await Hospital.findByIdAndUpdate(req.params.id, update, { new: true });
      if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
      res.json(hospital);
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
