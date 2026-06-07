const express = require('express');
const {
  getProfile,
  updateProfile,
  changePassword,
  getDashboard,
  getTransactions,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); // ✅ ADD

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', upload.single('profileImage'), updateProfile); // ✅ UPDATE
router.put('/change-password', changePassword);
router.get('/dashboard', getDashboard);
router.get('/transactions', getTransactions);

module.exports = router;