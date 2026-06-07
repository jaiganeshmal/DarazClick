const express = require('express');
const { getMyTeam, getReferralStats } = require('../controllers/referralController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/my-team', getMyTeam);
router.get('/stats', getReferralStats);

module.exports = router;
