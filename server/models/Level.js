const mongoose = require('mongoose');

const levelSchema = new mongoose.Schema(
  {
    level: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    referralsRequired: { type: Number, required: true, min: 0 },
    dailyTasks: { type: Number, required: true, min: 0 },
    taskReward: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Level', levelSchema);
