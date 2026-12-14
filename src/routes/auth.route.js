const express = require('express');

const router = express.Router();

const {
    sendOtp,
    verifyOtp,
    login,
    getCurrentUser,
} = require('../controllers/auth.controller');
const register = require('../controllers/register.controller');

router.post('/send-otp', sendOtp);

router.post('/verify-otp', verifyOtp);

router.post('/register', register);
router.post('/login', login);

router.get('/current-user', getCurrentUser);

const authMiddleware = require("../middleware/auth.middleware");

module.exports = router;