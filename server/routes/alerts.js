const express = require('express');
const Alert = require('../models/Alert');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// GET /api/alerts — list active + historical
router.get('/', async (req, res, next) => {
  try {
    const { status, limit = 50, page = 1 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const alerts = await Alert.find(filter)
      .sort({ triggeredAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('districtId', 'name division')
      .lean();
    const total = await Alert.countDocuments(filter);
    res.json({ alerts, total, page: parseInt(page) });
  } catch (err) {
    next(err);
  }
});

// GET /api/alerts/active — only active alerts
router.get('/active', async (req, res, next) => {
  try {
    const alerts = await Alert.find({ status: 'active' })
      .sort({ triggeredAt: -1 })
      .populate('districtId', 'name division geoCentroid')
      .lean();
    res.json(alerts);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/alerts/:id/acknowledge — health officials acknowledge alerts
router.patch('/:id/acknowledge', protect, restrictTo('health_official', 'city_admin'), async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: 'acknowledged', acknowledgedBy: req.user._id, acknowledgedAt: new Date() },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', protect, restrictTo('health_official', 'city_admin'), async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved' },
      { new: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
