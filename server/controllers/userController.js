const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const TaskCompletion = require('../models/TaskCompletion');

// @desc    Get user profile details
// @route   GET /api/user/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    // ✅ Fresh fetch — profileImage include hogi
    const user = await User.findById(req.user._id).select('-password -otp -otpExpiry');
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Update user profile details
// @route   PUT /api/user/profile
// @access  Private
const updateProfile = async (req, res) => {
  const { firstName, lastName, email, phone, city, countryCode } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    // Check if new email is already occupied by someone else
    if (email && email.toLowerCase() !== user.email) {
      const emailOccupied = await User.findOne({ email: email.toLowerCase() });
      if (emailOccupied) {
        return res.status(400).json({ success: false, message: 'This email is already in use by another user' });
      }
      user.email = email.toLowerCase();
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (city) user.city = city;
    if (countryCode) user.countryCode = countryCode;

    if (req.file && req.file.path) {
      user.profileImage = req.file.path;
    }
    
    const updatedUser = await user.save();

    // Remove sensitive fields
    const safeUser = updatedUser.toObject();
    delete safeUser.password;
    delete safeUser.otp;
    delete safeUser.otpExpiry;

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: safeUser,
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during profile update' });
  }
};

// @desc    Update user password
// @route   PUT /api/user/change-password
// @access  Private
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Please provide current and new passwords' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Match current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change Password Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during password change' });
  }
};

// @desc    Get user dashboard statistical summary
// @route   GET /api/user/dashboard
// @access  Private
const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get downline referrals count
    const referralCount = await User.countDocuments({ referredBy: userId });

    // Calculate today's tasks completed and today's task earning (since midnight local/UTC)
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);

    const todayCompletions = await TaskCompletion.find({
      userId: userId,
      completedAt: { $gte: midnight },
    });

    const todayTasksCompleted = todayCompletions.length;
    const todayEarning = todayCompletions.reduce((acc, current) => acc + current.earning, 0);

    // Get 5 recent transactions
    const recentTransactions = await Transaction.find({ userId: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      message: 'Dashboard loaded successfully',
      data: {
        balance: req.user.balance,
        level: req.user.level,
        totalDeposit: req.user.totalDeposit,
        totalWithdraw: req.user.totalWithdraw,
        referralCount,
        packageName: req.user.packageName || 'No Package Purchased',
        todayTasksCompleted,
        todayEarning,
        recentTransactions,
      },
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading dashboard' });
  }
};

const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: transactions,
    });
  } catch (error) {
    console.error('Get Transactions Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading transactions' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getDashboard,
  getTransactions,
};
