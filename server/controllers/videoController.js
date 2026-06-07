const Package = require('../models/Package');
const Video   = require('../models/Video');
const User    = require('../models/User');
const TaskCompletion = require('../models/TaskCompletion');
const Transaction    = require('../models/Transaction');
const Referral       = require('../models/Referral');
const { checkAndUpgradeUserLevel } = require('./taskController');

// @desc    Get standalone videos for user — day-based
// @route   GET /api/videos/my-videos
// @access  Private
const getMyVideos = async (req, res) => {
  try {
    // All standalone videos for user's level
    const allVideos = await Video.find({
      status: 'active',
      level:  req.user.level,
    }).sort({ day: 1 });

    if (allVideos.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        dayInfo: { currentDay: 0, totalDays: 0, allCompleted: true },
      });
    }

    const totalDays = Math.max(...allVideos.map(v => v.day || 1));

    // Which days completed
    const completedDays = await TaskCompletion.distinct('taskDay', {
      userId:   req.user._id,
      taskType: 'Video',
      // standalone videos don't have packageId — filter by taskId matching video ids
      taskId: { $in: allVideos.map(v => v._id.toString()) },
    });
    const completedDayNumbers = completedDays.map(d => Number(d)).filter(Boolean);

    // Find current day
    let currentDay = null;
    for (let d = 1; d <= totalDays; d++) {
      if (!completedDayNumbers.includes(d)) {
        currentDay = d;
        break;
      }
    }

    // All days done
    if (!currentDay) {
      return res.status(200).json({
        success: true,
        data: [],
        dayInfo: { currentDay: null, totalDays, allCompleted: true, completedDays: completedDayNumbers },
      });
    }

    // Videos for current day
    const todayVideos = allVideos.filter(v => (v.day || 1) === currentDay);

    // Which videos already completed (ever)
    const completedTaskDocs = await TaskCompletion.find({
      userId: req.user._id,
      taskId: { $in: allVideos.map(v => v._id.toString()) },
    });
    const completedTaskIds = completedTaskDocs.map(c => c.taskId.toString());

    const videosWithStatus = todayVideos.map(v => ({
      _id:       v._id,
      type:      'Video',
      title:     v.title,
      videoFile: v.videoUrl,
      earning:   v.earning,
      day:       v.day || 1,
      source:    'standalone',
      completed: completedTaskIds.includes(v._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      message: 'Video tasks loaded successfully',
      data: videosWithStatus,
      dayInfo: {
        currentDay,
        totalDays,
        allCompleted: false,
        completedDays: completedDayNumbers,
      },
    });
  } catch (error) {
    console.error('Get My Videos Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading video tasks' });
  }
};

// @desc    Complete a standalone video task
// @route   POST /api/videos/:videoId/complete
// @access  Private
const completeVideoTask = async (req, res) => {
  const videoId = req.params.videoId;
  const { stars } = req.body;

  if (!stars || stars < 1 || stars > 5) {
    return res.status(400).json({ success: false, message: 'Please provide rating stars between 1 and 5' });
  }

  try {
    if (!req.user.packageId) {
      return res.status(400).json({ success: false, message: 'Please subscribe to a package first' });
    }

    // Already completed ever
    const alreadyCompleted = await TaskCompletion.findOne({
      userId: req.user._id,
      taskId: videoId,
    });
    if (alreadyCompleted) {
      return res.status(400).json({ success: false, message: 'You have already completed this video task' });
    }

    const standaloneVideo = await Video.findById(videoId);
    if (!standaloneVideo) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const taskDay = standaloneVideo.day || 1;

    // First task check for referral commission
    const totalUserCompletions = await TaskCompletion.countDocuments({ userId: req.user._id });
    const isFirstTaskCompletion = totalUserCompletions === 0;

    // Save completion with taskDay
    const completion = new TaskCompletion({
      userId:    req.user._id,
      packageId: req.user.packageId,
      taskId:    standaloneVideo._id.toString(),
      taskTitle: standaloneVideo.title,
      taskType:  'Video',
      taskDay,
      stars:     parseInt(stars),
      earning:   standaloneVideo.earning,
      completedAt: new Date(),
    });
    await completion.save();

    const user = await User.findById(req.user._id);
    user.balance      += standaloneVideo.earning;
    user.totalDeposit += standaloneVideo.earning;
    await user.save();

    await Transaction.create({
      userId: user._id,
      type:   'credit',
      amount: standaloneVideo.earning,
      label:  `Video Reward — ${standaloneVideo.title} (Day ${taskDay})`,
      method: 'System',
    });

    let commissionMessage = '';

    // Referral commission on first task
    if (isFirstTaskCompletion && user.referredBy) {
      const pkg = await Package.findById(req.user.packageId);
      const commissionAmount = pkg?.price > 0 ? parseFloat((pkg.price * 0.10).toFixed(2)) : 50;
      const referrer = await User.findById(user.referredBy);
      if (referrer) {
        referrer.balance += commissionAmount;
        await referrer.save();

        await Transaction.create({
          userId: referrer._id,
          type:   'credit',
          amount: commissionAmount,
          label:  `Referral Commission — ${user.username} First Video Task`,
          method: 'System',
        });

        await Referral.findOneAndUpdate(
          { referrerId: referrer._id, referredId: user._id },
          { status: 'paid', commission: commissionAmount }
        );

        await checkAndUpgradeUserLevel(referrer._id);
        commissionMessage = `Referral commission of Rs ${commissionAmount} awarded to your sponsor.`;
      }
    }

    // Check if all videos for this day are done
    const allDayVideos = await Video.find({
      status: 'active',
      level:  req.user.level,
      day:    taskDay,
    });

    const completedVideoIds = await TaskCompletion.find({
      userId: req.user._id,
      taskId: { $in: allDayVideos.map(v => v._id.toString()) },
    }).distinct('taskId');

    const allDayDone = allDayVideos.every(v =>
      completedVideoIds.map(String).includes(v._id.toString())
    );

    return res.status(200).json({
      success: true,
      message: `Video submitted! You earned Rs ${standaloneVideo.earning}. ${commissionMessage}`,
      data: {
        balance:      user.balance,
        earning:      standaloneVideo.earning,
        dayCompleted: allDayDone,
        completedDay: taskDay,
      },
    });
  } catch (error) {
    console.error('Complete Video Task Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error completing video task' });
  }
};

module.exports = {
  getMyVideos,
  completeVideoTask,
};