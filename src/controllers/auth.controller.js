
const client = require('../config/twilio');
const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const EmailUser = require('../models/register.model');
const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
const bcrypt = require("bcryptjs");
const {
  createAccessToken,
  createTokenPair,
  setAuthCookies,
  setAccessTokenCookie,
  clearAuthCookies,
  getRequestCookies,
} = require('../utils/authTokens');
// SEND OTP
const sendOtp = async (req, res) => {


  try {
    let { mobileNumber } = req.body;

    if (!mobileNumber) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is required'
      });
    }

    // Normalize Indian mobile number
    mobileNumber = mobileNumber.replace(/\s+/g, '');

    if (/^[6-9]\d{9}$/.test(mobileNumber)) {
      mobileNumber = `+91${mobileNumber}`;
    }

    if (!/^\+91[6-9]\d{9}$/.test(mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Indian mobile number'
      });
    }

    const verification = await client.verify.v2
      .services(serviceSid)
      .verifications
      .create({
        to: mobileNumber,
        channel: 'sms'
      });

    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      status: verification.status
    });

  } catch (error) {
    console.error('Send OTP Error:', error.message);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// VERIFY OTP
const verifyOtp = async (req, res) => {
  try {
    let { mobileNumber, otp } = req.body;

    mobileNumber = String(mobileNumber || '').replace(/\s+/g, '');

    if (/^[6-9]\d{9}$/.test(mobileNumber)) {
      mobileNumber = `+91${mobileNumber}`;
    }

    if (
      !/^\+91[6-9]\d{9}$/.test(mobileNumber) ||
      !/^\d{4,10}$/.test(String(otp || ''))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid mobile number and OTP are required'
      });
    }

    const verificationCheck = await client.verify.v2
      .services(serviceSid)
      .verificationChecks
      .create({
        to: mobileNumber,
        code: String(otp)
      });

    if (verificationCheck.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Find existing user or create new user
    const user = await User.findOneAndUpdate(
      { mobileNumber },
      {
        $set: {
          isVerified: true
        },
        $setOnInsert: {
          mobileNumber,
          role: 'customer'
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );
    const tokens = createTokenPair(user._id, 'mobile');
    setAuthCookies(res, tokens);

    res.json({
      success: true,
      message: "Login successful",
      data: user,
      token: tokens.accessToken
    });

  } catch (error) {
    console.error('Verify OTP Error:', error.message);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    var user = await EmailUser.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const tokens = createTokenPair(user._id, 'email');
    setAuthCookies(res, tokens);

    const userData = user.toObject();
    delete userData.password;

    res.json({
      success: true,
      message: "Login successful",
      data: userData,
      token: tokens.accessToken
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const refreshtoken = async (req, res) => {
  try {
    const cookies = getRequestCookies(req);
    const refreshToken = cookies.refreshToken || req.body?.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token is required' });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );
    if ((decoded.tokenType && decoded.tokenType !== 'refresh') || !decoded.userId) {
      return res.status(401).json({
        message: 'Invalid refresh token'
      });
    }

    const accessToken = createAccessToken(decoded.userId, decoded.userType);
    setAccessTokenCookie(res, accessToken);

    return res.json({
      success: true,
      message: 'Token refreshed',
      token: accessToken
    });

  } catch (error) {
    return res.status(401).json({
      message: 'Refresh token expired or invalid'
    });
  }
};

const logout = (req, res) => {
  clearAuthCookies(res);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};


const getCurrentUser = async (req, res) => {
  try {
    const { userId, userType } = req.user;
    let user;

    if (userType === 'mobile') {
      user = await User.findById(userId);
    } else if (userType === 'email') {
      user = await EmailUser.findById(userId).select('-password');
    } else {
      // Support tokens issued before userType was added.
      user = await EmailUser.findById(userId).select('-password');
      if (!user) user = await User.findById(userId);
    }

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "User fetched successfully",
      data: user
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};


const sendEmailOtp = async (req, res) => {
  try {
    let { email } = req.body;

    // Validate email
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email address is required'
      });
    }

    email = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address'
      });
    }

    // Check Twilio configuration
    if (!serviceSid || !client) {
      return res.status(500).json({
        success: false,
        message: 'Twilio configuration missing'
      });
    }

    // Send Email OTP
    const verification = await client.verify.v2
      .services(serviceSid)
      .verifications
      .create({
        to: email,
        channel: 'email'
      });

    return res.status(200).json({
      success: true,
      message: 'Email OTP sent successfully',
      status: verification.status,
      email: email
    });

  } catch (error) {
    console.error('Twilio Email OTP Error:', {
      message: error.message,
      code: error.code,
      status: error.status,
      moreInfo: error.moreInfo
    });

    return res.status(500).json({
      success: false,
      message: 'Unable to send email OTP',
      errorCode: error.code || null
    });
  }
};


const verifyEmailOtp = async (req, res) => {
  try {
    let { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    // Normalize email
    email = email.trim().toLowerCase();

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address'
      });
    }

    // Validate OTP
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please enter a 6-digit OTP'
      });
    }

    // Verify OTP using Twilio
    const verification = await client.verify.v2
      .services(serviceSid)
      .verificationChecks
      .create({
        to: email,
        code: otp
      });

    if (verification.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      status: verification.status
    });

  } catch (error) {
    console.error('Verify Email OTP Error:', error.message);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
module.exports = {
  sendOtp,
  verifyOtp,
  login,
  getCurrentUser,
  refreshtoken,
  logout,
  sendEmailOtp,
  verifyEmailOtp
};
