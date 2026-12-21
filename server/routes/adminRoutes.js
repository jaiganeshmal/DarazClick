const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const Transaction = require('../models/Transaction');
const Withdrawal = require('../models/Withdrawal');
const Notification = require('../models/Notification');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserStatus,
  getPendingUserRequests,
  approveUserRequest,
  rejectUserRequest,
  getAdminPackages,
  createPackage,
  addTaskToPackage,
  updatePackage,
  deletePackage,
  getAllLevels,
  createLevel,
  updateLevel,
  deleteLevel,
  getAdminTaskCompletions,
  getPackagePurchases,
  getAdminVideos,
  createVideo,
  deleteVideo,
  getAdminWithdrawals,
  getWithdrawalReports,
  approveWithdrawal,
  rejectWithdrawal,
  getAdminPopups,
  createPopup,
  updatePopup,
  deletePopup,
  getAdminTickers,
  createTicker,
  updateTicker,
  deleteTicker,
  getAdminPushNotifications,
  createPush,
  updatePush,
  deletePush,
  getDashboardStats,
  adminForgotPassword,
  adminVerifyOTP,
  adminResetPassword,
  adminLogout,
  getReferralCommissions,
} = require('../controllers/adminController');


const { getSettings, updateSettings } = require('../controllers/SettingsController');
const Package = require('../models/Package');
const Certificate = require('../models/Certificate');
const RefundRequest = require('../models/RefundRequest');
const User = require('../models/User');
const TaskCompletion = require('../models/TaskCompletion');

// Public Admin Password Recovery Routes
router.post('/forgot-password', adminForgotPassword);
router.post('/verify-otp', adminVerifyOTP);
router.post('/reset-password', adminResetPassword);
router.post('/logout', adminLogout);

// All endpoints listed here require both standard authorization check AND admin permissions check
router.use(protect, adminOnly);

// 1. Analytics stats summary
router.get('/dashboard-stats', getDashboardStats);

// 2. User CRUD
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/status', updateUserStatus);

// 3. Pending User Approval Requests
router.get('/user-requests', getPendingUserRequests);
router.patch('/user-requests/:id/approve', approveUserRequest);
router.patch('/user-requests/:id/reject', rejectUserRequest);

// 4. Earning Package CRUD & file uploads for embedded tasks
router.get('/packages', getAdminPackages);
router.post('/packages', createPackage);
router.post('/packages/:id/tasks', upload.single('file'), addTaskToPackage); // Generic upload to handle image or video
router.put('/packages/:id', updatePackage);
router.delete('/packages/:id', deletePackage);

router.delete('/packages/:id/tasks/:taskId', async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });

    pkg.tasks = pkg.tasks.filter(t => t._id.toString() !== req.params.taskId);

    const dayGroups = {};
    pkg.tasks.forEach(t => {
      const d = t.day || 1;
      dayGroups[d] = (dayGroups[d] || 0) + 1;
    });
    pkg.dailyTasks = pkg.tasks.length > 0 ? Math.max(...Object.values(dayGroups)) : 0;

    await pkg.save();
    return res.status(200).json({ success: true, message: 'Task deleted', data: pkg });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
});

// 5. Hierarchy Levels CRUD
router.get('/levels', getAllLevels);
router.post('/levels', createLevel);
router.put('/levels/:id', updateLevel);
router.delete('/levels/:id', deleteLevel);

// 6. Histories
router.get('/task-history', getAdminTaskCompletions);
router.get('/package-purchases', getPackagePurchases);
router.get('/referrals', getReferralCommissions);

// 7. Video CRUD (standalone extra watch earning module)
router.get('/videos', getAdminVideos);
router.post('/videos', upload.single('videoFile'), createVideo);
router.delete('/videos/:id', deleteVideo);

// 8. Withdrawals (Pending/Processed/Approved)
router.get('/withdrawals', getAdminWithdrawals);
router.patch('/withdrawals/:id/approve', approveWithdrawal);
router.patch('/withdrawals/:id/reject', rejectWithdrawal);
router.get('/withdrawal-reports', getWithdrawalReports);

// 9. Popups announcements
router.get('/popups', getAdminPopups);
router.post('/popups', createPopup);
router.put('/popups/:id', updatePopup);
router.delete('/popups/:id', deletePopup);

// 10. Ticker messages (admin notifications)
router.get('/notifications', getAdminTickers);
router.post('/notifications', createTicker);
router.put('/notifications/:id', updateTicker);
router.delete('/notifications/:id', deleteTicker);

// 11. Push Notifications announcements
router.get('/push-notifications', getAdminPushNotifications);
router.post('/push-notifications', createPush);
router.put('/push-notifications/:id', updatePush);
router.delete('/push-notifications/:id', deletePush);

// 13. Certifications (admin)
router.get('/certifications', async (req, res) => {
  try {
    const certs = await Certificate.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: certs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading certificates' });
  }
});

router.post('/certifications', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a certificate image' });
    }
    const cert = await Certificate.create({
      title: req.body.title || '',
      image: req.file.path,
    });
    return res.status(201).json({ success: true, message: 'Certificate uploaded', data: cert });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error uploading certificate' });
  }
});

router.delete('/certifications/:id', async (req, res) => {
  try {
    const deleted = await Certificate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Certificate not found' });
    return res.status(200).json({ success: true, message: 'Certificate deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting certificate' });
  }
});

// 13. Refunds (admin)
router.get('/refunds', async (req, res) => {
  try {
    const refunds = await RefundRequest.find({})
      .populate('userId', 'firstName lastName email phone')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: refunds.filter(r => r.userId) });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading refunds' });
  }
});

router.patch('/refunds/:id/approve', async (req, res) => {
  try {
    const refund = await RefundRequest.findById(req.params.id);
    if (!refund) return res.status(404).json({ success: false, message: 'Refund request not found' });
    if (refund.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Refund already processed' });
    }

    const user = await User.findById(refund.userId);
    if (user) {
      // Account reset: bilkul naya account
      user.packageId = null;
      user.packageName = '';
      user.packagePurchasedAt = null;
      user.level = 0;
      user.balance = 0;
      user.totalDeposit = 0;
      user.totalWithdraw = 0;
      // welcomeBonusReceived intentionally true rehta hai (dobara bonus na mile)
      await user.save();

      await Promise.all([
        TaskCompletion.deleteMany({ userId: user._id }),
        Transaction.deleteMany({ userId: user._id }),
        Withdrawal.deleteMany({ userId: user._id }),
        Notification.deleteMany({ userId: user._id }),
        // Members: is user ki team khatam
        Referral.deleteMany({ referrerId: user._id }),
        User.updateMany({ referredBy: user._id }, { $set: { referredBy: null } }),
      ]);
    }

    refund.status = 'approved';
    refund.processedAt = new Date();
    await refund.save();

    return res.status(200).json({ success: true, message: 'Refund approved and account reset', data: refund });
  } catch (error) {
    console.error('Refund Approve Error:', error);
    return res.status(500).json({ success: false, message: 'Server error approving refund' });
  }
});

// 12. Site Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
module.exports = router;
