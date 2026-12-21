const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const Certificate = require('../models/Certificate');

// User + Admin: list certificates
router.get('/', protect, async (req, res) => {
  try {
    const certs = await Certificate.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: certs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading certificates' });
  }
});

// Admin: upload certificate
router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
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

// Admin: delete certificate
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Certificate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Certificate not found' });
    return res.status(200).json({ success: true, message: 'Certificate deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting certificate' });
  }
});

module.exports = router;