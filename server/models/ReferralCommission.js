const mongoose = require('mongoose');

const referralCommissionSchema = new mongoose.Schema(
    {
        referrerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // jisko commission mili
        referredId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // jisne package liya
        requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'PackagePurchaseRequest', required: true },
        packageName: { type: String },
        packagePrice: { type: Number, required: true },
        level: { type: Number, enum: [1, 2, 3], required: true },
        percent: { type: Number, required: true },
        commission: { type: Number, required: true },
    },
    { timestamps: true }
);

// Ek request + level par sirf ek baar commission (double payment se bachata hai)
referralCommissionSchema.index({ requestId: 1, level: 1 }, { unique: true });

module.exports = mongoose.model('ReferralCommission', referralCommissionSchema);