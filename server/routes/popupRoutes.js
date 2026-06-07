const express = require('express');
const router = express.Router();
const Popup = require('../models/Popup');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    const popups = await Popup.find({ active: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: popups,
    });
  } catch (error) {
    console.error('Get Active Popups Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error loading popups',
    });
  }
});

module.exports = router;
