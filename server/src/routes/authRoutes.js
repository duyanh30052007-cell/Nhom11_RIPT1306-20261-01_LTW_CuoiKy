const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequiredFields } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRequiredFields(['name', 'email', 'password']), register);
router.post('/login', validateRequiredFields(['email', 'password']), login);
router.get('/me', protect, getMe);

module.exports = router;
