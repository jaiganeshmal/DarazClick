const User = require('../models/User');
const Package = require('../models/Package');
const Level = require('../models/Level');
const Video = require('../models/Video');
const Withdrawal = require('../models/Withdrawal');
const Transaction = require('../models/Transaction');
const Referral = require('../models/Referral');
const TaskCompletion = require('../models/TaskCompletion');
const Popup = require('../models/Popup');
const TickerMessage = require('../models/TickerMessage');
const Notification = require('../models/Notification');
const PackagePurchaseRequest = require('../models/PackagePurchaseRequest');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const generateOTP = require('../utils/generateOTP');
const sendEmail = require('../utils/sendEmail');
const { generateTempToken } = require('../utils/generateToken');
const ReferralCommission = require('../models/ReferralCommission');

// ==========================================
// 1. USER MANAGEMENT ENDPOINTS
// ==========================================

// @desc    Get all users with search, filter, and pagination
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search || '';
  const status = req.query.status || '';
  const isAdmin = req.query.isAdmin || '';

  try {
    const query = {};

    // Search query
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
      ];
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Admin filter
    if (isAdmin !== '') {
      query.isAdmin = isAdmin === 'true';
    }

    const total = await User.countDocuments({ ...query, isAdmin: false })
    const users = await User.find({ ...query, isAdmin: false })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: {
        users,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Admin Get Users Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving users' });
  }
};

// @desc    Get a single user by ID with full details
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Fetch downline count, task completions count, and last 10 transactions
    const referrals = await User.find({ referredBy: user._id }).select('firstName lastName username email status');
    const completionsCount = await TaskCompletion.countDocuments({ userId: user._id });
    const transactions = await Transaction.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10);

    return res.status(200).json({
      success: true,
      message: 'User details loaded successfully',
      data: {
        user,
        referrals,
        completionsCount,
        transactions,
      },
    });
  } catch (error) {
    console.error('Admin Get User Details Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving user details' });
  }
};

// @desc    Update any field on a user document
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const fieldsToUpdate = { ...req.body };
    delete fieldsToUpdate.otp;
    delete fieldsToUpdate.otpExpiry;
    delete fieldsToUpdate.currentPassword; // ✅ body se hata do

    // ✅ Password update — currentPassword verify karo
    if (req.body.password) {
      if (!req.body.currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Please provide current password to change password',
        });
      }
      const isMatch = await bcrypt.compare(req.body.currentPassword, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect',
        });
      }
      const salt = await bcrypt.genSalt(10);
      fieldsToUpdate.password = await bcrypt.hash(req.body.password, salt);
    } else {
      delete fieldsToUpdate.password; // ✅ password nahi aaya toh delete karo
    }

    // ✅ Email change block — admin apna email nahi badal sakta
    // if (fieldsToUpdate.email && user.isAdmin) {
    //   return res.status(400).json({
    //     success: false,
    //     message: 'Admin email cannot be changed from here',
    //   });
    // }

    // Email uniqueness check
    if (fieldsToUpdate.email && fieldsToUpdate.email.toLowerCase() !== user.email) {
      const emailOccupied = await User.findOne({ email: fieldsToUpdate.email.toLowerCase() });
      if (emailOccupied) {
        return res.status(400).json({ success: false, message: 'Email address already occupied' });
      }
      fieldsToUpdate.email = fieldsToUpdate.email.toLowerCase();
    }

    // Username uniqueness check
    if (fieldsToUpdate.username && fieldsToUpdate.username.toLowerCase() !== user.username) {
      const usernameOccupied = await User.findOne({ username: fieldsToUpdate.username.toLowerCase() });
      if (usernameOccupied) {
        return res.status(400).json({ success: false, message: 'Username is already taken' });
      }
      fieldsToUpdate.username = fieldsToUpdate.username.toLowerCase();
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'User updated successfully by administrator',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Admin Update User Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating user profile' });
  }
};

// @desc    Delete a user completely
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userId = req.params.id;

    // Delete user
    await User.findByIdAndDelete(userId);

    // Delete all related data
    await Promise.all([
      TaskCompletion.deleteMany({ userId }),
      Transaction.deleteMany({ userId }),
      Withdrawal.deleteMany({ userId }),
      Referral.deleteMany({
        $or: [{ referrerId: userId }, { referredId: userId }],
      }),
      Notification.deleteMany({ userId }),
      PackagePurchaseRequest.deleteMany({ userId }),
      ReferralCommission.deleteMany({ $or: [{ referrerId: userId }, { referredId: userId }] }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'User and all related records deleted completely',
    });
  } catch (error) {
    console.error('Admin Delete User Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting user' });
  }
};

// @desc    Quick ban/unban or status modification of a user
// @route   PATCH /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
  const { status } = req.body;

  if (!status || !['pending', 'active', 'banned'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid status (pending, active, banned)' });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.status = status;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User status changed to '${status}' successfully`,
      data: {
        _id: user._id,
        username: user.username,
        status: user.status,
      },
    });
  } catch (error) {
    console.error('Admin Update Status Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};

// ==========================================
// 2. USER APPROVAL REQUESTS (PENDING LIST)
// ==========================================

// @desc    List all registration requests pending approval
// @route   GET /api/admin/user-requests
// @access  Private/Admin
const getPendingUserRequests = async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Pending users retrieved successfully',
      data: pendingUsers,
    });
  } catch (error) {
    console.error('Admin Get Requests Error:', error);
    return res.status(500).json({ success: false, message: 'Server error retrieving pending requests' });
  }
};

// @desc    Approve registration request
// @route   PATCH /api/admin/user-requests/:id/approve
// @access  Private/Admin
const approveUserRequest = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pending user not found' });
    }

    user.status = 'active';
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account '${user.username}' approved and activated successfully`,
      data: { _id: user._id, status: user.status },
    });
  } catch (error) {
    console.error('Admin Approve Request Error:', error);
    return res.status(500).json({ success: false, message: 'Server error approving request' });
  }
};

// @desc    Reject registration request (deletes user)
// @route   PATCH /api/admin/user-requests/:id/reject
// @access  Private/Admin
const rejectUserRequest = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pending user not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    // Delete referral linking if any exists
    await Referral.deleteOne({ referredId: req.params.id });

    return res.status(200).json({
      success: true,
      message: `User registration request for '${user.username}' rejected and record deleted`,
    });
  } catch (error) {
    console.error('Admin Reject Request Error:', error);
    return res.status(500).json({ success: false, message: 'Server error rejecting request' });
  }
};

// ==========================================
// 3. PACKAGE & EMBEDDED TASKS MANAGEMENT
// ==========================================

// @desc    Get all packages (active or inactive)
// @route   GET /api/admin/packages
// @access  Private/Admin
const getAdminPackages = async (req, res) => {
  try {
    const packages = await Package.find({}).sort({ level: 1 });
    return res.status(200).json({
      success: true,
      data: packages,
    });
  } catch (error) {
    console.error('Admin Get Packages Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading packages' });
  }
};

// @desc    Create a new earning package
// @route   POST /api/admin/packages
// @access  Private/Admin
const createPackage = async (req, res) => {
  const { name, level, price, referralsRequired, welcomeBonus, dailyTasks, status } = req.body;

  if (!name || level === undefined || !price || welcomeBonus === undefined || dailyTasks === undefined) {
    return res.status(400).json({ success: false, message: 'Please provide all required package parameters' });
  }

  try {
    const newPackage = await Package.create({
      name,
      level: parseInt(level),
      price: parseFloat(price),
      referralsRequired: parseInt(referralsRequired) || 0,
      welcomeBonus: parseFloat(welcomeBonus),
      dailyTasks: parseInt(dailyTasks),
      status: status || 'active',
      tasks: [], // Empty tasks, can upload files step-by-step
    });

    return res.status(201).json({
      success: true,
      message: 'Earning package created successfully',
      data: newPackage,
    });
  } catch (error) {
    console.error('Admin Create Package Error:', error);
    return res.status(500).json({ success: false, message: 'Server error creating earning package' });
  }
};

// @desc    Upload and append a task directly to an existing package (Multer image/video upload)
// @route   POST /api/admin/packages/:id/tasks
// @access  Private/Admin
// adminController.js mein addTaskToPackage function mein yeh change karo:

const addTaskToPackage = async (req, res) => {
  const packageId = req.params.id;
  const { title, type, earning, day, link } = req.body;

  if (!title || !type || !earning) {
    return res.status(400).json({ success: false, message: 'Please provide task title, type, and earning' });
  }

  if (!day || parseInt(day) < 1) {
    return res.status(400).json({ success: false, message: 'Please provide a valid day number (min 1)' });
  }

  if (type === 'Link' && !link) {
    return res.status(400).json({ success: false, message: 'Please provide a URL link for Link type task' });
  }

  try {
    const pkg = await Package.findById(packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    let productImage = '';
    let videoFile = '';

    if (req.file) {
      if (type === 'Rating') {
        productImage = req.file.path;
      } else if (type === 'Video') {
        videoFile = req.file.path;
      } else if (type === 'Link') {
        productImage = req.file.path;  // Link task me bhi productImage me save karo
      }
    }

    const newTask = {
      type,
      title,
      productImage,
      videoFile,
      link: type === 'Link' ? link : '',
      earning: parseFloat(earning),
      day: parseInt(day),   // ✅ day save karo
    };

    pkg.tasks.push(newTask);

    // ✅ dailyTasks = max tasks in a single day
    const dayGroups = {};
    pkg.tasks.forEach(t => {
      const d = t.day || 1;
      dayGroups[d] = (dayGroups[d] || 0) + 1;
    });
    pkg.dailyTasks = Math.max(...Object.values(dayGroups));

    await pkg.save();

    return res.status(200).json({
      success: true,
      message: 'Task added to package',
      data: pkg,
    });
  } catch (error) {
    console.error('Admin Add Task Error:', error);
    return res.status(500).json({ success: false, message: 'Server error uploading task to package' });
  }
};

// @desc    Update general package parameters
// @route   PUT /api/admin/packages/:id
// @access  Private/Admin
const updatePackage = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    const updatedPkg = await Package.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Package parameters updated successfully',
      data: updatedPkg,
    });
  } catch (error) {
    console.error('Admin Update Package Error:', error);
    return res.status(500).json({ success: false, message: 'Server error updating package' });
  }
};

// @desc    Delete package completely
// @route   DELETE /api/admin/packages/:id
// @access  Private/Admin
const deletePackage = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    await Package.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Earning package deleted successfully',
    });
  } catch (error) {
    console.error('Admin Delete Package Error:', error);
    return res.status(500).json({ success: false, message: 'Server error deleting package' });
  }
};

// ==========================================
// 4. LEVEL CONFIGURATION MANAGEMENT
// ==========================================

const getAllLevels = async (req, res) => {
  try {
    const levels = await Level.find({}).sort({ level: 1 });
    return res.status(200).json({ success: true, data: levels });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading levels' });
  }
};

const createLevel = async (req, res) => {
  const { level, name, referralsRequired, dailyTasks, taskReward, active } = req.body;
  try {
    const newLvl = await Level.create({
      level: parseInt(level),
      name,
      referralsRequired: parseInt(referralsRequired),
      dailyTasks: parseInt(dailyTasks),
      taskReward: parseFloat(taskReward),
      active: active !== undefined ? active : true,
    });
    return res.status(201).json({ success: true, message: 'Level created successfully', data: newLvl });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error creating level' });
  }
};

const updateLevel = async (req, res) => {
  try {
    const updated = await Level.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Level not found' });
    return res.status(200).json({ success: true, message: 'Level updated', data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error updating level' });
  }
};

const deleteLevel = async (req, res) => {
  try {
    const deleted = await Level.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Level not found' });
    return res.status(200).json({ success: true, message: 'Level deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting level' });
  }
};

// ==========================================
// 5. TRANSACTION & COMPLETION HISTORIES
// ==========================================

// @desc    Get all task completions with user details
// @route   GET /api/admin/task-history
// @access  Private/Admin
const getAdminTaskCompletions = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const type = req.query.type || '';

  try {
    const query = {};
    if (type) query.taskType = type;

    const total = await TaskCompletion.countDocuments(query);
    const completions = await TaskCompletion.find(query)
      .populate('userId', 'firstName lastName username email')
      .populate('packageId', 'name')
      .sort({ completedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      data: {
        completions,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error loading task completions' });
  }
};

// @desc    List all package purchases with users details
// @route   GET /api/admin/package-purchases
// @access  Private/Admin
const getPackagePurchases = async (req, res) => {
  try {
    const users = await User.find({ packageId: { $ne: null }, isAdmin: false })
      .select('firstName lastName username email packageName packagePurchasedAt level welcomeBonusReceived packageId')
      .populate('packageId', 'name level price welcomeBonus') // ✅ populate add karo
      .sort({ packagePurchasedAt: -1 });

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error listing package purchases' });
  }
};

// @desc    Referral commission records (Level 1 + 2)
// @route   GET /api/admin/referrals
const getReferralCommissions = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const level = parseInt(req.query.level);

  try {
    const query = level ? { level } : {};

    const [total, referrals, byLevel, topReferrers] = await Promise.all([
      ReferralCommission.countDocuments(query),
      ReferralCommission.find(query)
        .populate('referrerId', 'firstName lastName username email')
        .populate('referredId', 'firstName lastName username email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      ReferralCommission.aggregate([
        { $group: { _id: '$level', count: { $sum: 1 }, amount: { $sum: '$commission' } } },
      ]),
      ReferralCommission.aggregate([
        { $group: { _id: '$referrerId', commission: { $sum: '$commission' }, count: { $sum: 1 } } },
        { $sort: { commission: -1 } },
        { $limit: 3 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { commission: 1, count: 1, firstName: '$user.firstName', lastName: '$user.lastName', email: '$user.email' } },
      ]),
    ]);

    const l1 = byLevel.find((l) => l._id === 1) || { count: 0, amount: 0 };
    const l2 = byLevel.find((l) => l._id === 2) || { count: 0, amount: 0 };
    const l3 = byLevel.find((l) => l._id === 3) || { count: 0, amount: 0 };

    return res.status(200).json({
      success: true,
      data: {
        referrals,
        total,
        page,
        totalPages: Math.ceil(total / limit) || 1,
        stats: {
          totalCount: l1.count + l2.count + l3.count,
          level1Commission: l1.amount,
          level2Commission: l2.amount,
          level3Commission: l3.amount,
          totalCommission: l1.amount + l2.amount + l3.amount,
        },
        topReferrers,
      },
    });
  } catch (error) {
    console.error('Get Referral Commissions Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading referral commissions' });
  }
};

// ==========================================
// 6. STANDALONE VIDEO earning module
// ==========================================

const getAdminVideos = async (req, res) => {
  try {
    const videos = await Video.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: videos });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading videos' });
  }
};

const createVideo = async (req, res) => {
  const { title, earning, level, day } = req.body; // ✅ day add

  if (!title || !earning) {
    return res.status(400).json({ success: false, message: 'Please provide title and earning' });
  }

  try {
    let videoUrl = '';
    if (req.file) {
      videoUrl = req.file.path;
    } else {
      return res.status(400).json({ success: false, message: 'Please upload a video file' });
    }

    const video = await Video.create({
      title,
      videoUrl,
      earning: parseFloat(earning),
      level: parseInt(level) || 0,
      day: parseInt(day) || 1, // ✅ day save
    });

    return res.status(201).json({ success: true, message: 'Video uploaded successfully', data: video });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error uploading video' });
  }
};

const deleteVideo = async (req, res) => {
  try {
    const deleted = await Video.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Video not found' });
    return res.status(200).json({ success: true, message: 'Video deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error deleting video' });
  }
};

// ==========================================
// 7. WITHDRAWAL CONFIRMATION & REFUND LOOPS
// ==========================================

// @desc    Get all withdrawal requests with status filter
// @route   GET /api/admin/withdrawals
// @access  Private/Admin
const getAdminWithdrawals = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, method } = req.query;

  try {
    const query = {};
    if (status) query.status = status;
    if (method) query.method = method;

    const total = await Withdrawal.countDocuments(query);
    const withdrawals = await Withdrawal.find(query)
      .populate('userId', 'firstName lastName username email balance phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      data: { withdrawals, total, page, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading withdrawals' });
  }
};

const getWithdrawalReports = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, method } = req.query;

  try {
    const query = {};
    if (status) query.status = status;
    if (method) query.method = method;

    const [total, withdrawals, approved, rejected, paidAgg] = await Promise.all([
      Withdrawal.countDocuments(query),
      Withdrawal.find(query)
        .populate('userId', 'firstName lastName username email phone')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Withdrawal.countDocuments({ status: 'approved' }),
      Withdrawal.countDocuments({ status: 'rejected' }),
      Withdrawal.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        withdrawals, total, page,
        totalPages: Math.ceil(total / limit) || 1,
        approved, rejected,
        totalPaid: paidAgg[0]?.total || 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error loading reports' });
  }
};

// @desc    Approve withdrawal payout (confirm lock)
// @route   PATCH /api/admin/withdrawals/:id/approve
// @access  Private/Admin
const approveWithdrawal = async (req, res) => {
  try {
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      return res.status(404).json({ success: false, message: 'Withdrawal request not found' });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Withdrawal is already completed/rejected' });
    }

    withdrawal.status = 'approved';
    await withdrawal.save();

    return res.status(200).json({
      success: true,
      message: 'Withdrawal approved successfully',
      data: withdrawal,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error approving withdrawal' });
  }
};

// @desc    Reject withdrawal payout and automatically refund balance
// @route   PATCH /api/admin/withdrawals/:id/reject
// @access  Private/Admin
const rejectWithdrawal = async (req, res) => {
  try {
    const withdrawal = await Withdrawal.findById(req.params.id);
    if (!withdrawal) {
      return res.status(404).json({ success: false, message: 'Withdrawal request not found' });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Withdrawal is already completed/rejected' });
    }

    withdrawal.status = 'rejected';
    await withdrawal.save();

    // REVERSAL LOOP: Refund amount to user balance, deduct from totalWithdraw atomically
    const user = await User.findById(withdrawal.userId);
    if (user) {
      user.balance += withdrawal.amount;
      user.totalWithdraw = Math.max(0, user.totalWithdraw - withdrawal.amount);
      await user.save();

      // Log credit transaction for refund
      await Transaction.create({
        userId: user._id,
        type: 'credit',
        amount: withdrawal.amount,
        label: 'Withdrawal Refund',
        method: 'System',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Withdrawal rejected successfully. Funds automatically refunded to user balance.',
      data: withdrawal,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error rejecting withdrawal' });
  }
};

// ==========================================
// 8. TICKER, PUSH AND POPUPS ANNOUNCEMENTS
// ==========================================

// Popups CRUD
const getAdminPopups = async (req, res) => {
  try {
    const popups = await Popup.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: popups });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const createPopup = async (req, res) => {
  try {
    const popup = await Popup.create(req.body);
    return res.status(201).json({ success: true, data: popup });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const updatePopup = async (req, res) => {
  try {
    const popup = await Popup.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    return res.status(200).json({ success: true, data: popup });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const deletePopup = async (req, res) => {
  try {
    await Popup.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Popup deleted' });
  } catch (e) { return res.status(500).json({ success: false }); }
};

// Tickers CRUD (mounts under admin/notifications in prompt)
const getAdminTickers = async (req, res) => {
  try {
    const tickers = await TickerMessage.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: tickers });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const createTicker = async (req, res) => {
  try {
    const ticker = await TickerMessage.create(req.body);
    return res.status(201).json({ success: true, data: ticker });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const updateTicker = async (req, res) => {
  try {
    const ticker = await TickerMessage.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    return res.status(200).json({ success: true, data: ticker });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const deleteTicker = async (req, res) => {
  try {
    await TickerMessage.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Ticker deleted' });
  } catch (e) { return res.status(500).json({ success: false }); }
};

// Push Notifications CRUD
const getAdminPushNotifications = async (req, res) => {
  try {
    const pushes = await Notification.find({ type: 'push' }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: pushes });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const createPush = async (req, res) => {
  const { title, message, active, sendDaily } = req.body;
  try {
    const push = await Notification.create({
      type: 'push',
      trigger: 'manual',
      icon: 'bell',
      title,
      message,
      active: active !== undefined ? active : true,
      sendDaily: sendDaily !== undefined ? sendDaily : true,
    });
    return res.status(201).json({ success: true, data: push });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const updatePush = async (req, res) => {
  try {
    const push = await Notification.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    return res.status(200).json({ success: true, data: push });
  } catch (e) { return res.status(500).json({ success: false }); }
};

const deletePush = async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Push notification deleted' });
  } catch (e) { return res.status(500).json({ success: false }); }
};

// ==========================================
// 9. HIGH LEVEL ANALYTICS SUMMARY
// ==========================================

// @desc    Get dashboard metrics stats
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const userFilter = { isAdmin: false };

    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);

    const [
      totalUsers, activeUsers, pendingUsers, bannedUsers,
      totalPackages, totalPackagePurchases, pendingPurchaseRequests,
      pendingWithdrawals, totalTaskCompletions, todayTaskCompletions,
      totalReferrals, revenueAgg, bonusAgg, withdrawnAgg,
    ] = await Promise.all([
      User.countDocuments(userFilter),
      User.countDocuments({ ...userFilter, status: 'active' }),
      User.countDocuments({ ...userFilter, status: 'pending' }),
      User.countDocuments({ ...userFilter, status: 'banned' }),

      Package.countDocuments({}),
      PackagePurchaseRequest.countDocuments({ status: 'approved' }),
      PackagePurchaseRequest.countDocuments({ status: 'pending' }),

      Withdrawal.countDocuments({ status: 'pending' }),
      TaskCompletion.countDocuments({}),
      TaskCompletion.countDocuments({ completedAt: { $gte: midnight } }),
      Referral.countDocuments({}),

      // Revenue = approved purchase requests ka amount
      PackagePurchaseRequest.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      // Bonus paid = welcome bonus credit transactions
      Transaction.aggregate([
        { $match: { type: 'credit', label: { $regex: 'welcome bonus', $options: 'i' } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      // Withdrawn = approved withdrawals
      Withdrawal.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Admin metrics loaded successfully',
      data: {
        totalUsers,
        activeUsers,
        pendingUsers,
        bannedUsers,
        totalPackages,
        totalPackagePurchases,
        pendingPurchaseRequests,
        totalRevenue: revenueAgg[0]?.total || 0,
        totalBonusPaid: bonusAgg[0]?.total || 0,
        pendingWithdrawals,
        totalWithdrawn: withdrawnAgg[0]?.total || 0,
        totalTaskCompletions,
        todayTaskCompletions,
        totalReferrals,
      },
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    return res.status(500).json({ success: false, message: 'Server error calculating analytics stats' });
  }
};

// @desc    Admin Forgot Password - Sends 6-digit OTP
// @route   POST /api/admin/forgot-password
// @access  Public
const adminForgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide email' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase(), isAdmin: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No admin account with this email' });
    }

    const otp = generateOTP();
    const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes from now

    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
        <h2 style="color: #ff6000; text-align: center;">DarazClick Admin Support</h2>
        <p>Dear Admin,</p>
        <p>You have requested an OTP to reset your administrative password. Please use the following 6-digit verification code:</p>
        <div style="background-color: #f7f7f7; text-align: center; padding: 15px; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #d9534f; margin: 20px 0; border-radius: 5px; border: 1px dashed #d9534f;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px;">This code will expire in 10 minutes. If you did not make this request, please secure your account immediately.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 30px;"/>
        <p style="text-align: center; font-size: 11px; color: #aaa;">&copy; ${new Date().getFullYear()} DarazClick. All Rights Reserved.</p>
      </div>
    `;

    await sendEmail({
      email: user.email,
      subject: 'DarazClick Admin - Password Reset OTP',
      html: emailHtml,
    });

    return res.status(200).json({
      success: true,
      message: 'OTP sent to admin email',
    });
  } catch (error) {
    console.error('Admin Forgot Password Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Admin Verify OTP - Generates temp resetToken
// @route   POST /api/admin/verify-otp
// @access  Public
const adminVerifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: 'Please provide email and OTP' });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase(), isAdmin: true });
    if (!user || !user.otp || !user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'Invalid request or OTP expired' });
    }

    if (Date.now() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'OTP expired. Request a new one' });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // Generate short-lived temp token (10 min)
    const resetToken = generateTempToken(user.email);

    return res.status(200).json({
      success: true,
      resetToken,
    });
  } catch (error) {
    console.error('Admin Verify OTP Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Admin Reset Password - Resets password with temp resetToken
// @route   POST /api/admin/reset-password
// @access  Public
const adminResetPassword = async (req, res) => {
  const { password } = req.body;

  // Extract resetToken from Authorization header
  let resetToken = '';
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    resetToken = req.headers.authorization.split(' ')[1];
  } else if (req.headers.authorization) {
    resetToken = req.headers.authorization;
  }

  if (!resetToken) {
    return res.status(400).json({ success: false, message: 'Please provide password reset token' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  try {
    // Verify resetToken
    let decoded;
    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Reset token is invalid or has expired' });
    }

    if (decoded.purpose !== 'reset-password') {
      return res.status(401).json({ success: false, message: 'Invalid token purpose' });
    }

    const user = await User.findOne({ email: decoded.email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.isAdmin !== true) {
      return res.status(403).json({ success: false, message: 'Not authorized as admin' });
    }

    // Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Clear otp parameters
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    console.error('Admin Reset Password Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// @desc    Logout admin
// @route   POST /api/admin/logout
// @access  Public
const adminLogout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin logged out successfully",
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserStatus,
  getPendingUserRequests,
  approveUserRequest,
  rejectUserRequest,
  getAdminPackages,
  createPackage,
  addTaskToPackage,
  updatePackage,
  deletePackage,
  getAllLevels,
  createLevel,
  updateLevel,
  deleteLevel,
  getAdminTaskCompletions,
  getPackagePurchases,
  getAdminVideos,
  createVideo,
  deleteVideo,
  getAdminWithdrawals,
  getWithdrawalReports,
  approveWithdrawal,
  rejectWithdrawal,
  getAdminPopups,
  createPopup,
  updatePopup,
  deletePopup,
  getAdminTickers,
  createTicker,
  updateTicker,
  deleteTicker,
  getAdminPushNotifications,
  createPush,
  updatePush,
  deletePush,
  getDashboardStats,
  adminForgotPassword,
  adminVerifyOTP,
  adminResetPassword,
  adminLogout,
  getReferralCommissions,
};
