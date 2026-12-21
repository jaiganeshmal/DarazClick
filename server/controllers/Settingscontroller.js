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
      'jazzcashNumber', 'jazzcashName',
      'whatsappCommunity', 'whatsappChannel', 'whatsappAdmin',
      'supportEmail',
    ];

    const settings = await getOrCreate();
    fields.forEach(f => {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    });

    for (const f of ['referralLevel1Percent', 'referralLevel2Percent', 'referralLevel3Percent']) {
      if (req.body[f] !== undefined) {
        const n = Number(req.body[f]);
        if (isNaN(n) || n < 0 || n > 100) {
          return res.status(400).json({ success: false, message: 'Referral percentage must be between 0 and 100' });
        }
        settings[f] = n;
      }
    }

    const totalPercent =
      (Number(settings.referralLevel1Percent) || 0) +
      (Number(settings.referralLevel2Percent) || 0) +
      (Number(settings.referralLevel3Percent) || 0);
    if (totalPercent > 100) {
      return res.status(400).json({ success: false, message: 'Total referral commission cannot exceed 100%' });
    }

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