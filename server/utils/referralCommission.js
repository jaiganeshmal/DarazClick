const User = require('../models/User');
const SiteSettings = require('../models/SiteSettings');
const Transaction = require('../models/Transaction');
const ReferralCommission = require('../models/ReferralCommission');

const awardReferralCommissions = async ({ buyer, pkg, request }) => {
  const settings = await SiteSettings.findOne();
  const percents = {
    1: Number(settings?.referralLevel1Percent) || 0,
    2: Number(settings?.referralLevel2Percent) || 0,
    3: Number(settings?.referralLevel3Percent) || 0,
  };

  const paid = [];
  const seen = new Set([String(buyer._id)]); // kisi ko ek hi request par do baar na mile
  let current = buyer;

  for (const level of [1, 2, 3]) {
    if (!current.referredBy) break;

    const referrer = await User.findById(current.referredBy);
    if (!referrer || referrer.isAdmin || seen.has(String(referrer._id))) break;
    seen.add(String(referrer._id));

    const percent = percents[level];
    const amount = parseFloat(((request.amount * percent) / 100).toFixed(2));

    if (percent > 0 && amount > 0 && referrer.status !== 'banned') {
      try {
        const record = await ReferralCommission.create({
          referrerId: referrer._id,
          referredId: buyer._id,
          requestId: request._id,
          packageName: pkg.name,
          packagePrice: request.amount,
          level,
          percent,
          commission: amount,
        });

        await User.updateOne(
          { _id: referrer._id },
          { $inc: { balance: amount, totalDeposit: amount } }
        );

        await Transaction.create({
          userId: referrer._id,
          type: 'credit',
          amount,
          label: `Referral Commission (Level ${level}) — ${buyer.username}`,
          method: 'System',
        });

        paid.push(record);
      } catch (err) {
        if (err.code !== 11000) throw err; // is request/level ki commission pehle ja chuki
      }
    }

    current = referrer;
  }

  return paid;
};

module.exports = { awardReferralCommissions };