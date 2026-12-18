const express = require('express');

const router = express.Router();

const {
    sendOtp,
    verifyOtp,
    login,
    getCurrentUser,
    refreshtoken,
    logout,
    sendEmailOtp,
    verifyEmailOtp
} = require('../controllers/auth.controller');
const register = require('../controllers/register.controller');
const authMiddleware = require("../middleware/auth.middleware");

router.post('/send-otp', sendOtp);

router.post('/verify-otp', verifyOtp);

router.post('/register', register);
router.post('/login', login);

router.get('/current-user', authMiddleware, getCurrentUser);
router.post('/refresh-token', refreshtoken);
router.post('/logout', logout);
router.get('/send-opt-email', sendEmailOtp);
router.post("verify-email-opt", verifyEmailOtp);


module.exports = router;
