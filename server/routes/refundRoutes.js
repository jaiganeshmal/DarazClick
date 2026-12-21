const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const RefundRequest = require('../models/RefundRequest');
const PackagePurchaseRequest = require('../models/PackagePurchaseRequest');
const Package = require('../models/Package');
const Withdrawal = require('../models/Withdrawal');

// User: submit refund request
router.post('/submit', protect, async (req, res) => {
    const { payoutMethod, accountTitle, account } = req.body;

    if (!['Easypaisa', 'JazzCash'].includes(payoutMethod) || !accountTitle?.trim() || !account?.trim()) {
        return res.status(400).json({ success: false, message: 'Please provide payout method, account title and account number' });
    }

    try {
        if (req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin cannot request a refund' });
        }
        if (!req.user.packageId) {
            return res.status(400).json({ success: false, message: 'You do not have an active package' });
        }

        const pendingPurchase = await PackagePurchaseRequest.findOne({ userId: req.user._id, status: 'pending' });
        if (pendingPurchase) {
            return res.status(400).json({ success: false, message: 'Refund is not available while a package request is pending' });
        }

        const pendingRefund = await RefundRequest.findOne({ userId: req.user._id, status: 'pending' });
        if (pendingRefund) {
            return res.status(400).json({ success: false, message: 'You already have a pending refund request' });
        }

        const pendingWithdrawal = await Withdrawal.findOne({ userId: req.user._id, status: 'pending' });
        if (pendingWithdrawal) {
            return res.status(400).json({ success: false, message: 'Please wait for your pending withdrawal to be processed before requesting a refund' });
        }

        const pkg = await Package.findById(req.user.packageId);
        const paid = await PackagePurchaseRequest.findOne({
            userId: req.user._id,
            packageId: req.user.packageId,
            status: 'approved',
        }).sort({ createdAt: -1 });

        const amount = paid ? paid.amount : (pkg ? pkg.price : 0);

        const refund = await RefundRequest.create({
            userId: req.user._id,
            packageId: req.user.packageId,
            packageName: req.user.packageName || pkg?.name || '',
            amount,
            payoutMethod,
            accountTitle: accountTitle.trim(),
            account: account.trim(),
        });

        return res.status(201).json({ success: true, message: 'Refund request submitted', data: refund });
    } catch (error) {
        console.error('Refund Submit Error:', error);
        return res.status(500).json({ success: false, message: 'Server error submitting refund request' });
    }
});

// User: my pending refund (or null)
router.get('/my', protect, async (req, res) => {
    try {
        const refund = await RefundRequest.findOne({ userId: req.user._id, status: 'pending' });
        return res.status(200).json({ success: true, data: refund });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error loading refund' });
    }
});

module.exports = router;