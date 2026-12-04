const express = require('express');
const {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  deleteShowtime,
} = require('../controllers/showtimeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequiredFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getShowtimes);
router.get('/:id', getShowtimeById);
router.post(
  '/',
  protect,
  authorize('admin'),
  validateRequiredFields(['movie', 'room', 'startTime']),
  createShowtime
);
router.delete('/:id', protect, authorize('admin'), deleteShowtime);

module.exports = router;
