const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Referral = require('../models/Referral');
const { generateToken, generateTempToken } = require('../utils/generateToken');
const generateOTP = require('../utils/generateOTP');
const sendEmail = require('../utils/sendEmail');

// Helper to generate a unique 6-character alphanumeric referral code
const generateUniqueReferralCode = async () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let code = '';
  
  while (!isUnique) {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const existingUser = await User.findOne({ referralCode: code });
    if (!existingUser) {
      isUnique = true;
    }
  }
  return code;
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const {
    firstName,
    lastName,
    username,
    email,
    password,
    phone,
    countryCode,
    city,
    country,
    referralCode, // Referral code of the inviter
  } = req.body;

  try {
    // Check if email unique
    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'Email address already registered' });
    }

    // Check if username unique
    const usernameExists = await User.findOne({ username: username.toLowerCase() });
    if (usernameExists) {
      return res.status(400).json({ success: false, message: 'Username is already taken' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate unique referral code for the new user
    const personalReferralCode = await generateUniqueReferralCode();

    let referredByUser = null;
    // Find inviter if code is provided
    if (referralCode) {
      referredByUser = await User.findOne({ referralCode: referralCode.toUpperCase() });
    }

    // Create user with status pending
    const newUser = new User({
      firstName,
      lastName,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      countryCode: countryCode || "+92",
      city,
      country: country || "Pakistan",
      referralCode: personalReferralCode,
      referredBy: referredByUser ? referredByUser._id : null,
      status: 'pending', // Requires admin approval to login
    });

    await newUser.save();

    // If successfully referred, create referral track log
    if (referredByUser) {
      await Referral.create({
        referrerId: referredByUser._id,
        referredId: newUser._id,
        commission: 0,
        status: 'pending',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Your account is pending administrator approval.',
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during registration' });
  }
};

// @desc    Authenticate user and get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Match password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // If the logging-in user is an admin
    if (user.isAdmin) {
      if (user.status === 'banned') {
        return res.status(403).json({ success: false, message: 'Account banned' });
      }

      // Generate JWT with { id, isAdmin: true }
      const token = jwt.sign(
        { id: user._id, isAdmin: true },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      return res.status(200).json({
        success: true,
        token,
        data: {
          _id: user._id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          isAdmin: user.isAdmin,
        },
      });
    }

    // Regular User Login Rules
    // Check Account Status
    if (user.status === 'pending') {
      return res.status(403).json({ success: false, message: 'Account pending approval. Please wait for an administrator to activate your account.' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: 'Account banned. Please contact platform support.' });
    }

    // Generate regular user JWT
    const token = generateToken(user._id);

    // Strip password and otp from response payload
    const safeUserData = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      email: user.email,
      phone: user.phone,
      countryCode: user.countryCode,
      city: user.city,
      country: user.country,
      level: user.level,
      balance: user.balance,
      totalDeposit: user.totalDeposit,
      totalWithdraw: user.totalWithdraw,
      referralCode: user.referralCode,
      referredBy: user.referredBy,
      packageId: user.packageId,
      packageName: user.packageName,
      packagePurchasedAt: user.packagePurchasedAt,
      welcomeBonusReceived: user.welcomeBonusReceived,
      easypaisa: user.easypaisa,
      jazzcash: user.jazzcash,
      status: user.status,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
    };

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: safeUserData,
      },
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login' });
  }
};

// @desc    Send 6-digit verification OTP for password recovery
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email address' });
    }

    // Check account status
    if (user.status === 'banned') {
      return res.status(403).json({ success: false, message: 'This account is banned' });
    }

    const otp = generateOTP();
    const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes from now

    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();

    // Prepare Nodemailer Email HTML template
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
        <h2 style="color: #ff6000; text-align: center;">DarazClick Support</h2>
        <p>Dear ${user.firstName},</p>
        <p>You have requested an OTP to reset your password. Please use the following 6-digit verification code:</p>
        <div style="background-color: #f7f7f7; text-align: center; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #333; margin: 20px 0; border-radius: 5px; border: 1px dashed #ff6000;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px;">This code will expire in 10 minutes. If you did not make this request, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;"/>
        <p style="text-align: center; font-size: 11px; color: #aaa;">&copy; ${new Date().getFullYear()} DarazClick. All Rights Reserved.</p>
      </div>
    `;

    const dispatched = await sendEmail({
      email: user.email,
      subject: 'Password Recovery Verification Code — DarazClick',
      html: emailHtml,
    });

    return res.status(200).json({
      success: true,
      message: 'A 6-digit verification OTP has been sent to your email address.',
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during password recovery' });
  }
};

// @desc    Verify OTP code and return short-lived reset token
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: 'Please provide email and verification OTP' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.otp || !user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'Invalid request or OTP expired' });
    }

    // Verify OTP matching and expiry
    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Incorrect verification code' });
    }

    if (Date.now() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'Verification code has expired' });
    }

    // Immediately clear OTP fields to prevent re-use
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // Generate brief temporary JWT for password reset verification
    const tempToken = generateTempToken(user.email);

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully. You may now reset your password.',
      data: {
        tempToken,
      },
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during OTP verification' });
  }
};

// @desc    Reset password using temp token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  const { tempToken, password } = req.body;

  if (!tempToken || !password) {
    return res.status(400).json({ success: false, message: 'Please provide the password reset token and new password' });
  }

  // Validate password length
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  try {
    // Decode temporary reset token
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Reset token is invalid or has expired' });
    }

    // Validate purpose
    if (decoded.purpose !== 'reset-password') {
      return res.status(401).json({ success: false, message: 'Invalid token purpose' });
    }

    const user = await User.findOne({ email: decoded.email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Clear otp parameters
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Your password has been successfully updated. You may now login.',
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during password reset' });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

module.exports = {
  register,
  login,
  forgotPassword,
  verifyOTP,
  resetPassword,
  logout,
};
