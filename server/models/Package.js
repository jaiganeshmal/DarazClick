// server/models/Package.js

const mongoose = require('mongoose');

const embeddedTaskSchema = new mongoose.Schema({
   type:         { type: String, enum: ["Rating", "Video", "Link"], required: true },
  title:        { type: String, required: true, trim: true },
  productImage: { type: String, default: "" },
  videoFile:    { type: String, default: "" },
  link:         { type: String, default: "" }, 
  earning:      { type: Number, required: true, min: 0 },
  day:          { type: Number, required: true, min: 1, default: 1 }, // ✅ Day field
});

const packageSchema = new mongoose.Schema(
  {
    name:              { type: String, required: true, trim: true },
    level:             { type: Number, required: true },
    price:             { type: Number, required: true, min: 0 },
    referralsRequired: { type: Number, default: 0, min: 0 },
    welcomeBonus:      { type: Number, required: true, min: 0 },
    dailyTasks:        { type: Number, required: true, min: 0 },
    status:            { type: String, enum: ["active", "inactive"], default: "active" },
    tasks:             [embeddedTaskSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);