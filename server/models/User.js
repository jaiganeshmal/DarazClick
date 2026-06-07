const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    countryCode: { type: String, default: "+92" },
    city: { type: String, required: true },
    country: { type: String, default: "Pakistan" },
    level: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },
    totalDeposit: { type: Number, default: 0 },
    totalWithdraw: { type: Number, default: 0 },
    referralCode: { type: String, unique: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: "Package", default: null },
    packageName: { type: String, default: "" },
    packagePurchasedAt: { type: Date, default: null },
    welcomeBonusReceived: { type: Boolean, default: false },
    easypaisa: { type: String, default: "" },
    jazzcash: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    status: { type: String, enum: ["pending", "active", "banned"], default: "pending" },
    isAdmin: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
