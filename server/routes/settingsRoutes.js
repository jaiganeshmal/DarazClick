// server/routes/settingsRoutes.js

const express = require('express');
const router = express.Router();
const { getPublicSettings } = require('../controllers/settingsController');

// ── Public: GET /api/settings ─────────────────────────────────
// No auth required — frontend freely use kar sakta hai
router.get('/', getPublicSettings);

module.exports = router;