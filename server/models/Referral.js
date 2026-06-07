const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema(
  {
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    referredId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    commission: { type: Number, default: 0 },
    status: { type: String, enum: ["paid", "pending"], default: "pending" }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Referral', referralSchema);
