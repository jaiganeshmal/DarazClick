const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // e.g. "no_package", "bonus", "push"
    trigger: { type: String, default: "" }, // e.g., "purchase", "daily"
    icon: { type: String, default: "bell" },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
    sendDaily: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
