const express = require('express');
const { getMyNotifications, getActiveTickers } = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my', getMyNotifications);
router.get('/', getActiveTickers);

module.exports = router;
