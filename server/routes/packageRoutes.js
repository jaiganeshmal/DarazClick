const express = require('express');
const { getPackages,  } = require('../controllers/packageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply authorization check
router.use(protect);

router.get('/', getPackages);
// router.post('/purchase/:id', purchasePackage);

module.exports = router;
