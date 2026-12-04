const express = require('express');
const { getRevenueStats } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/revenue', protect, authorize('admin'), getRevenueStats);

module.exports = router;
