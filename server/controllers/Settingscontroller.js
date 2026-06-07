// server/controllers/settingsController.js

const SiteSettings = require('../models/SiteSettings');

const getOrCreate = async () => {
  let s = await SiteSettings.findOne();
  if (!s) s = await SiteSettings.create({});
  return s;
};

// ── Public: GET /api/settings ─────────────────────────────────
const getPublicSettings = async (req, res) => {
  try {
    const settings = await getOrCreate();
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error loading settings' });
  }
};

// ── Admin: GET /api/admin/settings ────────────────────────────
const getSettings = async (req, res) => {
  try {
    const settings = await getOrCreate();
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error loading settings' });
  }
};

// ── Admin: PUT /api/admin/settings ────────────────────────────
const updateSettings = async (req, res) => {
  try {
    const fields = [
      'easypaisaNumber', 'easypaisaName',
      'jazzcashNumber',  'jazzcashName',
      'whatsappCommunity', 'whatsappChannel', 'whatsappAdmin',
      'supportEmail',
    ];

    const settings = await getOrCreate();
    fields.forEach(f => {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    });
    await settings.save();

    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: settings,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error updating settings' });
  }
};

module.exports = { getPublicSettings, getSettings, updateSettings };