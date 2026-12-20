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



module.exports = {
  getPackages,
};
