const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const Referral = require('../models/Referral');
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
} = require('../controllers/adminController');

const { getSettings, updateSettings } = require('../controllers/SettingsController');
const Package = require('../models/Package');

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

router.delete('/packages/:id/tasks/:taskId',  async (req, res) => {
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
router.get('/referrals', async (req, res) => {
  // Let's implement a quick list referrals endpoint for admin here as inline or simple fetch
  try {
    const referrals = await Referral.find({})
      .populate('referrerId', 'username email')
      .populate('referredId', 'username email')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: referrals });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading referrals' });
  }
});

// 7. Video CRUD (standalone extra watch earning module)
router.get('/videos', getAdminVideos);
router.post('/videos', upload.single('videoFile'), createVideo);
router.delete('/videos/:id', deleteVideo);

// 8. Withdrawals (Pending/Processed/Approved)
router.get('/withdrawals', getAdminWithdrawals);
router.patch('/withdrawals/:id/approve', approveWithdrawal);
router.patch('/withdrawals/:id/reject', rejectWithdrawal);
router.get('/withdrawal-reports', getAdminWithdrawals); // withdrawal report matches list of withdrawals sorted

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

// 12. Site Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
module.exports = router;
