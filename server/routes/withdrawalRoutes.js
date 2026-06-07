const express = require('express');
const { requestWithdrawal, getWithdrawalHistory } = require('../controllers/withdrawalController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/request', requestWithdrawal);
router.get('/history', getWithdrawalHistory);

module.exports = router;
