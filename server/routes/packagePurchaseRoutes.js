// server/routes/packagePurchaseRoutes.js

const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const PackagePurchaseRequest = require('../models/PackagePurchaseRequest');
const Package = require('../models/Package');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const { awardReferralCommissions } = require('../utils/referralCommission');

// ── User: Submit purchase request ─────────────────────────────
// POST /api/package-requests/submit
router.post('/submit', protect, upload.single('paymentProof'), async (req, res) => {
    const { packageId, paymentMethod, paymentAccount, transactionId } = req.body;

    if (!packageId || !paymentMethod || !paymentAccount || !transactionId) {
        return res.status(400).json({ success: false, message: 'Please provide all payment details' });
    }

    try {
        if (req.user.isAdmin) {
            return res.status(403).json({ success: false, message: 'Admin cannot submit package requests' });
        }
        const pkg = await Package.findById(packageId);
        if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });

        // Only upgrade to a higher level package
        if (req.user.packageId) {
            const currentPkg = await Package.findById(req.user.packageId);
            if (currentPkg && pkg.level <= currentPkg.level) {
                return res.status(400).json({
                    success: false,
                    message: 'You can only upgrade to a higher level package',
                });
            }
        }

        // Only one pending request at a time
        const anyPending = await PackagePurchaseRequest.findOne({
            userId: req.user._id,
            status: 'pending',
        });
        if (anyPending) {
            return res.status(400).json({
                success: false,
                message: 'You already have a pending package request',
            });
        }

        // Check if user already has pending request for this package
        const existing = await PackagePurchaseRequest.findOne({
            userId: req.user._id,
            packageId,
            status: 'pending',
        });
        if (existing) {
            return res.status(400).json({ success: false, message: 'You already have a pending request for this package' });
        }

        // Check if transaction ID already used
        const duplicateTxn = await PackagePurchaseRequest.findOne({ transactionId });
        if (duplicateTxn) {
            return res.status(400).json({ success: false, message: 'This Transaction ID has already been used' });
        }

        let paymentProof = '';
        if (req.file) {
            paymentProof = req.file.path; // Cloudinary URL
        }

        const request = await PackagePurchaseRequest.create({
            userId: req.user._id,
            packageId: pkg._id,
            amount: pkg.price,
            paymentMethod,
            paymentAccount,
            paymentProof,
            transactionId,
        });

        return res.status(201).json({
            success: true,
            message: 'Payment request submitted. Awaiting admin approval.',
            data: request,
        });
    } catch (error) {
        console.error('Submit Purchase Request Error:', error);
        return res.status(500).json({ success: false, message: 'Server error submitting request' });
    }
});

// ── User: Get my purchase requests ───────────────────────────
// GET /api/package-requests/my
router.get('/my', protect, async (req, res) => {
    try {
        const requests = await PackagePurchaseRequest.find({ userId: req.user._id })
            .populate('packageId', 'name level price welcomeBonus')
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, data: requests });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error loading requests' });
    }
});

// ── Admin: Get all purchase requests ─────────────────────────
// GET /api/package-requests/admin/all
router.get('/admin/all', protect, adminOnly, async (req, res) => {
    const status = req.query.status || '';
    try {
        const query = status ? { status } : {};
        const requests = await PackagePurchaseRequest.find(query)
            .populate('userId', 'firstName lastName email phone isAdmin')
            .populate('packageId', 'name level price welcomeBonus')
            .sort({ createdAt: -1 });

        // Filter out deleted users
        const filtered = requests.filter(r => r.userId !== null && r.userId.isAdmin !== true);

        return res.status(200).json({ success: true, data: filtered });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error loading requests' });
    }
});

// ── Admin: Approve purchase request ──────────────────────────
// PATCH /api/package-requests/admin/:id/approve
router.patch('/admin/:id/approve', protect, adminOnly, async (req, res) => {
    try {
        const request = await PackagePurchaseRequest.findById(req.params.id)
            .populate('packageId');

        if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
        if (request.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Request already processed' });
        }

        const user = await User.findById(request.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const pkg = request.packageId;
        if (!pkg) return res.status(404).json({ success: false, message: 'Package no longer exists' });
        let bonusGiven = false;

        // Give welcome bonus if first purchase
        if (!user.welcomeBonusReceived) {
            user.balance += pkg.welcomeBonus;
            user.totalDeposit += pkg.welcomeBonus;
            user.welcomeBonusReceived = true;
            bonusGiven = true;

            await Transaction.create({
                userId: user._id,
                type: 'credit',
                amount: pkg.welcomeBonus,
                label: `Welcome Bonus — ${pkg.name}`,
                method: 'System',
            });
        }

        // Assign package to user
        user.packageId = pkg._id;
        user.packageName = pkg.name;
        user.packagePurchasedAt = new Date();
        if (pkg.level > user.level) user.level = pkg.level;  // ✅ Sirf upgrade hoga
        await user.save();

        // Referral commission (Level 1 + Level 2)
        await awardReferralCommissions({ buyer: user, pkg, request });

        // Update request status
        request.status = 'approved';
        await request.save();

        return res.status(200).json({
            success: true,
            message: bonusGiven
                ? `Package "${pkg.name}" approved for ${user.firstName}. Welcome bonus credited.`
                : `Package "${pkg.name}" approved for ${user.firstName}.`,
            data: request,
        });
    } catch (error) {
        console.error('Approve Purchase Request Error:', error);
        return res.status(500).json({ success: false, message: 'Server error approving request' });
    }
});

// ── Admin: Reject purchase request ───────────────────────────
// PATCH /api/package-requests/admin/:id/reject
router.patch('/admin/:id/reject', protect, adminOnly, async (req, res) => {
    const { adminNote } = req.body;
    try {
        const request = await PackagePurchaseRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
        if (request.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Request already processed' });
        }

        request.status = 'rejected';
        request.adminNote = adminNote || '';
        await request.save();

        return res.status(200).json({
            success: true,
            message: 'Purchase request rejected.',
            data: request,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error rejecting request' });
    }
});

module.exports = router;