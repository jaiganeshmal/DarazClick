const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount:       { type: Number, required: true, min: 100 },
    method:       { type: String, enum: ["Easypaisa", "JazzCash"], required: true },
    accountTitle: { type: String, required: true },   // ← NEW
    account:      { type: String, required: true },
    status:       { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Withdrawal', withdrawalSchema);