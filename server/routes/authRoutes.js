const express = require('express');
const { check } = require('express-validator');
const {
  register,
  login,
  forgotPassword,
  verifyOTP,
  resetPassword,
  logout,
} = require('../controllers/authController');

const router = express.Router();

// Input validators for register endpoint
const registerValidator = [
  check('firstName', 'First name is required (minimum 2 characters)').trim().isLength({ min: 2 }),
  check('lastName', 'Last name is required (minimum 2 characters)').trim().isLength({ min: 2 }),
  check('username', 'Username must be at least 3 characters').trim().isLength({ min: 3 }),
  check('email', 'Please provide a valid email address').trim().isEmail().normalizeEmail(),
  check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
  check('phone', 'Phone number is required').trim().notEmpty(),
  check('city', 'City is required').trim().notEmpty(),
];

router.post('/register', registerValidator, register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
router.post('/logout',  logout);

module.exports = router;
