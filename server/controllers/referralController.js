const User = require('../models/User');
const Package = require('../models/Package');
const SiteSettings = require('../models/SiteSettings');
const ReferralCommission = require('../models/ReferralCommission');

// GET /api/referral/my-team  (3 levels)
const getMyTeam = async (req, res) => {
  try {
    const userId = req.user._id;
    const fields = 'firstName lastName username email level status createdAt';

    const level1 = await User.find({ referredBy: userId }).select(fields).sort({ createdAt: -1 });
    const l1Ids = level1.map((u) => u._id);

    const level2 = l1Ids.length
      ? await User.find({ referredBy: { $in: l1Ids } }).select(fields).sort({ createdAt: -1 })
      : [];
    const l2Ids = level2.map((u) => u._id);

    const level3 = l2Ids.length
      ? await User.find({ referredBy: { $in: l2Ids } }).select(fields).sort({ createdAt: -1 })
      : [];

    const earned = await ReferralCommission.aggregate([
      { $match: { referrerId: userId } },
      { $group: { _id: '$referredId', total: { $sum: '$commission' } } },
    ]);
    const earnedMap = new Map(earned.map((e) => [String(e._id), e.total]));

    const format = (u, referralLevel) => ({
      _id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      username: u.username,
      email: referralLevel === 1 ? u.email : '', // sirf direct referrals ki email dikhegi
      level: u.level,
      status: u.status,
      createdAt: u.createdAt,
      referralLevel,
      commissionEarned: earnedMap.get(String(u._id)) || 0,
    });

    return res.status(200).json({
      success: true,
      message: 'Team members loaded successfully',
      data: [
        ...level1.map((u) => format(u, 1)),
        ...level2.map((u) => format(u, 2)),
        ...level3.map((u) => format(u, 3)),
      ],
    });
  } catch (error) {
    console.error('Get My Team Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading team' });
  }
};

// GET /api/referral/stats
const getReferralStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalReferrals, activeReferrals, byLevel, settings, pkg] = await Promise.all([
      User.countDocuments({ referredBy: userId }),
      User.countDocuments({ referredBy: userId, status: 'active' }),
      ReferralCommission.aggregate([
        { $match: { referrerId: userId } },
        { $group: { _id: '$level', total: { $sum: '$commission' } } },
      ]),
      SiteSettings.findOne(),
      req.user.packageId ? Package.findById(req.user.packageId).select('dailyTasks') : null,
    ]);

    const amountOf = (lvl) => byLevel.find((l) => l._id === lvl)?.total || 0;
    const level1Commission = amountOf(1);
    const level2Commission = amountOf(2);
    const level3Commission = amountOf(3);

    return res.status(200).json({
      success: true,
      message: 'Referral statistics loaded successfully',
      data: {
        totalReferrals,
        activeReferrals,
        totalCommission: level1Commission + level2Commission + level3Commission,
        level1Commission,
        level2Commission,
        level3Commission,
        level1Percent: settings?.referralLevel1Percent || 0,
        level2Percent: settings?.referralLevel2Percent || 0,
        level3Percent: settings?.referralLevel3Percent || 0,
        level: req.user.level || 0,
        dailyLimit: pkg?.dailyTasks || 0,
      },
    });
  } catch (error) {
    console.error('Referral Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading referral stats' });
  }
};

module.exports = { getMyTeam, getReferralStats };