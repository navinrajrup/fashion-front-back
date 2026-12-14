
const client = require('../config/twilio');
const User = require("../models/user.model");
const jwt = require("jsonwebtoken");
const EmailUser = require('../models/register.model');
const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
const bcrypt = require("bcryptjs");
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

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      user: {
        id: user._id,
        mobileNumber: user.mobileNumber,
        role: user.role,
        isVerified: user.isVerified
      }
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

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );



    // res.cookie("refreshToken", refreshToken, {
    //   httpOnly: true,
    //   secure: false,
    //   sameSite: "strict",
    //   maxAge: 7 * 24 * 60 * 60 * 1000,
    // });

    res.json({
      message: "Login successful",
      data: user,
      token: token,
      refreshToken: refreshToken
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId;

    console.log("User ID:", userId);

    const user = await EmailUser.findById(userId);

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

module.exports = {
  sendOtp,
  verifyOtp,
  login,
  getCurrentUser
};
