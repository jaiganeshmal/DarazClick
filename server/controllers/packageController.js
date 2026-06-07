const Package = require('../models/Package');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Level = require('../models/Level');
const Notification = require('../models/Notification');

// @desc    Get all active earning packages
// @route   GET /api/packages
// @access  Private
const getPackages = async (req, res) => {
  try {
    const packages = await Package.find({ status: 'active' });

    // Map packages to highlight the user's currently purchased package
    const formattedPackages = packages.map((pkg) => {
      const isPurchased = req.user.packageId && req.user.packageId.toString() === pkg._id.toString();
      return {
        ...pkg.toObject(),
        isPurchased,
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Active packages loaded successfully',
      data: formattedPackages,
    });
  } catch (error) {
    console.error('Get Packages Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading packages' });
  }
};

// @desc    Purchase an earning package
// @route   POST /api/packages/purchase/:id
// @access  Private
// const purchasePackage = async (req, res) => {
//   const packageId = req.params.id;

//   try {
//     // Find package
//     const pkg = await Package.findOne({ _id: packageId, status: 'active' });
//     if (!pkg) {
//       return res.status(404).json({ success: false, message: 'Earning package not found or inactive' });
//     }

//     const user = await User.findById(req.user._id);

//     // Enforce duplication checks
//     if (user.packageId && user.packageId.toString() === pkg._id.toString()) {
//       return res.status(400).json({ success: false, message: 'You have already purchased this package' });
//     }

//     // Verify referrals condition
//     // Fetch user downline count
//     const referralCount = await User.countDocuments({ referredBy: user._id });
//     if (referralCount < pkg.referralsRequired) {
//       return res.status(400).json({
//         success: false,
//         message: `Purchase failed: This package requires at least ${pkg.referralsRequired} active referrals. You currently have ${referralCount}.`,
//       });
//     }

//     let bonusGranted = 0;

//     // Check Welcome Bonus Eligibility
//     if (!user.welcomeBonusReceived) {
//       bonusGranted = pkg.welcomeBonus;
      
//       // Perform atomic addition to balances
//       user.balance += bonusGranted;
//       user.totalDeposit += bonusGranted;
//       user.welcomeBonusReceived = true;

//       // Create Audit Transaction Log
//       await Transaction.create({
//         userId: user._id,
//         type: 'credit',
//         amount: bonusGranted,
//         label: `Welcome Bonus — ${pkg.name}`,
//         method: 'System',
//       });
//     }

//     // Assign package parameters to user
//     user.packageId = pkg._id;
//     user.packageName = pkg.name;
//     user.packagePurchasedAt = new Date();

//     // Check if new package level is higher than current user level
//     if (pkg.level > user.level) {
//       user.level = pkg.level;
//     }

//     // Save user update
//     await user.save();

//     // Create Notification log (which can be read dynamic in my-notifications)
//     await Notification.create({
//       type: 'bonus',
//       trigger: 'purchase',
//       icon: 'gift',
//       title: 'Welcome Bonus Claimed!',
//       message: `Congratulations! You received a bonus of Rs ${bonusGranted} for subscribing to the ${pkg.name} package.`,
//       active: true,
//       sendDaily: false,
//     });

//     // Strip password and otp fields for the return payload
//     const safeUser = user.toObject();
//     delete safeUser.password;
//     delete safeUser.otp;
//     delete safeUser.otpExpiry;

//     return res.status(200).json({
//       success: true,
//       message: `Package ${pkg.name} purchased successfully!`,
//       data: {
//         user: safeUser,
//         welcomeBonus: bonusGranted,
//       },
//     });
//   } catch (error) {
//     console.error('Purchase Package Error:', error);
//     return res.status(500).json({ success: false, message: 'Internal server error during package purchase' });
//   }
// };

module.exports = {
  getPackages,
  // purchasePackage,
};
