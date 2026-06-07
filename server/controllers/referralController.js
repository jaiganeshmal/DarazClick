const User = require('../models/User');
const Referral = require('../models/Referral');

// @desc    Get user downline referral team details
// @route   GET /api/referral/my-team
// @access  Private
const getMyTeam = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all users who were invited by this user
    const team = await User.find({ referredBy: userId })
      .select('firstName lastName username email level status createdAt')
      .sort({ createdAt: -1 });

    const formattedTeam = team.map((member) => ({
      name: `${member.firstName} ${member.lastName}`,
      username: member.username,
      email: member.email,
      level: member.level,
      status: member.status,
      joinedDate: member.createdAt,
    }));

    return res.status(200).json({
      success: true,
      message: 'Team members loaded successfully',
      data: formattedTeam,
    });
  } catch (error) {
    console.error('Get My Team Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading team' });
  }
};

// @desc    Get referral status and earnings stats
// @route   GET /api/referral/stats
// @access  Private
const getReferralStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Count total downline users registered
    const totalReferrals = await User.countDocuments({ referredBy: userId });

    // Count active downline users registered
    const activeReferrals = await User.countDocuments({ referredBy: userId, status: 'active' });

    // Aggregate total referral commission paid out
    const paidReferrals = await Referral.find({
      referrerId: userId,
      status: 'paid',
    });

    const totalCommission = paidReferrals.reduce((acc, current) => acc + (current.commission || 0), 0);

    return res.status(200).json({
      success: true,
      message: 'Referral statistics loaded successfully',
      data: {
        totalReferrals,
        activeReferrals,
        totalCommission,
      },
    });
  } catch (error) {
    console.error('Referral Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading referral stats' });
  }
};

module.exports = {
  getMyTeam,
  getReferralStats,
};
