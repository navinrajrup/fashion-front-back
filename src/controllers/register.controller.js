const User = require("../models/register.model");
const bcrypt = require("bcryptjs");
const EmailUser = require('../models/register.model');

const register = async (req, res) => {
  console.log("Register request body:", req.body);

  try {

    const { fullName, email, password, mobileNumber, agreeTerms } = req.body || {};
    // 1. Required fields validation
    console.log("1--------");
    console.log({ fullName, email, password, mobileNumber, agreeTerms }, req.body);
    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Full name, email and password are required",
      });
    }

    // 2. Clean input
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobileNumber ? mobileNumber.trim() : null;
    const agreeTermsValue = agreeTerms === true || agreeTerms === 'true';
    console.log("1--------")
    // 3. Password validation
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }
    console.log("2--------")
    // 4. Check existing user
    const existingUser = await EmailUser.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }
    console.log("3--------")
    // 5. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create user

    const user = await EmailUser.create({
      fullName: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      mobileNumber: cleanMobile,
      agreeTerms: agreeTermsValue

    });

    // 7. Response
    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

module.exports = register;