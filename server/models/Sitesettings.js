// server/models/SiteSettings.js

const mongoose = require('mongoose');

const SiteSettingsSchema = new mongoose.Schema({
  // Payment Numbers
  easypaisaNumber: { type: String, default: '' },
  easypaisaName: { type: String, default: '' },
  jazzcashNumber: { type: String, default: '' },
  jazzcashName: { type: String, default: '' },

  // WhatsApp / Community
  whatsappCommunity: { type: String, default: '' },
  whatsappChannel: { type: String, default: '' },
  whatsappAdmin: { type: String, default: '' },

  // Support
  supportEmail: { type: String, default: '' },

  referralLevel1Percent: { type: Number, default: 0, min: 0, max: 100 },
  referralLevel2Percent: { type: Number, default: 0, min: 0, max: 100 },
  referralLevel3Percent: { type: Number, default: 0, min: 0, max: 100 },
}, { timestamps: true });

module.exports = mongoose.model('SiteSettings', SiteSettingsSchema);