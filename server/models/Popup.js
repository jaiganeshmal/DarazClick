const mongoose = require('mongoose');

const popupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    bgColor: { type: String, default: "#ffffff" },
    showEvery: { type: Number, default: 5 }, // e.g. every 5 page/login events
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Popup', popupSchema);
