const mongoose = require('mongoose');

const refundRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', default: null },
    packageName: { type: String, default: '' },
    amount: { type: Number, required: true },
    payoutMethod: { type: String, enum: ['Easypaisa', 'JazzCash'], required: true },
    accountTitle: { type: String, required: true, trim: true },
    account: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'approved'], default: 'pending' },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RefundRequest', refundRequestSchema);