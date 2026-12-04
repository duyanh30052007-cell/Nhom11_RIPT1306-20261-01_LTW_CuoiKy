const express = require('express');
const { getRooms, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateRequiredFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getRooms);
router.post(
  '/',
  protect,
  authorize('admin'),
  validateRequiredFields(['name', 'rows', 'cols', 'basePrice', 'vipPrice']),
  createRoom
);
router.put('/:id', protect, authorize('admin'), updateRoom);
router.delete('/:id', protect, authorize('admin'), deleteRoom);

module.exports = router;
