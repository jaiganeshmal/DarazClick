// server/models/Video.js

const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema(
  {
    title:    { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    earning:  { type: Number, required: true, min: 0 },
    status:   { type: String, enum: ["active", "inactive"], default: "active" },
    level:    { type: Number, default: 0 },
    day:      { type: Number, default: 1, min: 1 }, // ✅ Day field
  },
  { timestamps: true }
);

module.exports = mongoose.model('Video', videoSchema);