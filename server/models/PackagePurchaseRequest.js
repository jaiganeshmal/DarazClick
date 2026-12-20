// server/models/PackagePurchaseRequest.js

const mongoose = require('mongoose');

const PackagePurchaseRequestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  packageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Easypaisa', 'JazzCash'],
    required: true,
  },
  paymentAccount: {
    type: String,
    required: true,
  },
  transactionId: {
    type: String,
    required: true,
    unique: true,
  },
  paymentProof: {
    type: String, // Cloudinary URL of screenshot
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  adminNote: {
    type: String,
    default: '',
  },
},
 {
    timestamps: true,
  }
);

module.exports = mongoose.model('PackagePurchaseRequest', PackagePurchaseRequestSchema);