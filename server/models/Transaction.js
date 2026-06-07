const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["credit", "debit"], required: true },
    amount: { type: Number, required: true, min: 0 },
    label: { type: String, required: true, trim: true },
    method: { type: String, required: true, default: "System" }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
