const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const RefundRequest = require('../models/RefundRequest');

// @desc    Request a withdrawal payout
// @route   POST /api/withdrawal/request
// @access  Private
const requestWithdrawal = async (req, res) => {
  const { amount, method, accountTitle, account } = req.body;

  if (!amount || isNaN(amount)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid withdrawal amount' });
  }

  const withdrawAmount = parseFloat(amount);
  if (withdrawAmount < 100) {
    return res.status(400).json({ success: false, message: 'Minimum withdrawal amount is Rs 100' });
  }

  if (!method || !['Easypaisa', 'JazzCash'].includes(method)) {
    return res.status(400).json({ success: false, message: 'Please select a valid payment method (Easypaisa or JazzCash)' });
  }

  if (!accountTitle || accountTitle.trim() === '') {
    return res.status(400).json({ success: false, message: 'Please provide the account title / holder name' });
  }

  if (!account || account.trim() === '') {
    return res.status(400).json({ success: false, message: 'Please provide the account number' });
  }

  try {
    const user = await User.findById(req.user._id);

    const pendingRefund = await RefundRequest.findOne({ userId: user._id, status: 'pending' });
    if (pendingRefund) {
      return res.status(400).json({ success: false, message: 'Withdrawals are disabled while your refund request is pending' });
    }

    if (user.balance < withdrawAmount) {
      return res.status(400).json({ success: false, message: 'Withdrawal failed: Insufficient account balance' });
    }

    const pendingRequest = await Withdrawal.findOne({ userId: user._id, status: 'pending' });
    if (pendingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending withdrawal request. Please wait for it to be processed.',
      });
    }

    user.balance -= withdrawAmount;
    user.totalWithdraw += withdrawAmount;
    await user.save();

    const withdrawal = await Withdrawal.create({
      userId: user._id,
      amount: withdrawAmount,
      method: method,
      accountTitle: accountTitle.trim(),
      account: account.trim(),
      status: 'pending',
    });

    await Transaction.create({
      userId: user._id,
      type: 'debit',
      amount: withdrawAmount,
      label: `Withdrawal — ${method}`,
      method: method,
    });

    return res.status(201).json({
      success: true,
      message: 'Withdrawal request submitted successfully!',
      data: withdrawal,
    });
  } catch (error) {
    console.error('Withdrawal Request Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during withdrawal request' });
  }
};

// @desc    Get current user's withdrawal history
// @route   GET /api/withdrawal/history
// @access  Private
const getWithdrawalHistory = async (req, res) => {
  try {
    const history = await Withdrawal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, message: 'Withdrawal history loaded', data: history });
  } catch (error) {
    console.error('Withdrawal History Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { requestWithdrawal, getWithdrawalHistory };