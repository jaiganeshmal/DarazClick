const Package = require('../models/Package');
const User = require('../models/User');
const TaskCompletion = require('../models/TaskCompletion');
const Transaction = require('../models/Transaction');
const Referral = require('../models/Referral');
const Level = require('../models/Level');

// Helper to check and upgrade referrer level
const checkAndUpgradeUserLevel = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const referredUsers = await User.find({ referredBy: userId });
    let activeReferralCount = 0;
    for (const refUser of referredUsers) {
      const completionsCount = await TaskCompletion.countDocuments({ userId: refUser._id });
      if (completionsCount > 0) activeReferralCount++;
    }

    const levels = await Level.find({ active: true }).sort({ level: -1 });
    for (const lvl of levels) {
      if (activeReferralCount >= lvl.referralsRequired) {
        if (lvl.level > user.level) {
          user.level = lvl.level;
          await user.save();
        }
        break;
      }
    }
  } catch (error) {
    console.error('Level upgrade check error:', error);
  }
};

// @desc    Get today's tasks based on day progress
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    if (!req.user.packageId) {
      return res.status(200).json({
        success: true,
        message: 'No package subscribed.',
        data: [],
        dayInfo: null,
      });
    }

    const pkg = await Package.findById(req.user.packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Subscribed package not found' });
    }

    // ✅ Both Rating AND Video tasks
    const allTasks = pkg.tasks.filter((t) => t.type === 'Rating' || t.type === 'Video' || t.type === 'Link');

    const totalDays = allTasks.length > 0
      ? Math.max(...allTasks.map(t => t.day || 1))
      : 0;

    if (totalDays === 0) {
      return res.status(200).json({
        success: true,
        message: 'No tasks configured for this package.',
        data: [],
        dayInfo: { currentDay: 0, totalDays: 0, allCompleted: true },
      });
    }

    // Which days are fully completed
    const completedDays = await TaskCompletion.distinct('taskDay', {
      userId: req.user._id,
      packageId: pkg._id,
    });
    const completedDayNumbers = completedDays.map(d => Number(d)).filter(Boolean);

    // ✅ Real calendar day based logic
const packagePurchasedAt = req.user.packagePurchasedAt;
if (!packagePurchasedAt) {
  return res.status(200).json({
    success: true,
    message: 'Package purchase date not found.',
    data: [],
    dayInfo: null,
  });
}

// Aaj ka calendar day number (package purchase se kitne din guzre)
const now = new Date();
const purchaseDate = new Date(packagePurchasedAt);

// Dono ko midnight pe set karo — sirf date compare karo
now.setHours(0, 0, 0, 0);
purchaseDate.setHours(0, 0, 0, 0);

const msPerDay = 24 * 60 * 60 * 1000;
const daysSincePurchase = Math.floor((now - purchaseDate) / msPerDay);

// Aaj ka allowed day (1-based)
const todayAllowedDay = Math.min(daysSincePurchase + 1, totalDays);

// Current day — lowest incomplete day jo aaj tak allowed ho
let currentDay = null;
for (let d = 1; d <= todayAllowedDay; d++) {
  if (!completedDayNumbers.includes(d)) {
    currentDay = d;
    break;
  }
}

    // All days completed
    if (!currentDay) {
      return res.status(200).json({
        success: true,
        message: 'You have completed all tasks for this package.',
        data: [],
        dayInfo: { currentDay: null, totalDays, allCompleted: true },
      });
    }

    // Get tasks for current day — both types
    const todayTasks = allTasks.filter(t => (t.day || 1) === currentDay);

    // Which tasks already completed (ever)
    const completedTaskDocs = await TaskCompletion.find({
      userId: req.user._id,
      packageId: pkg._id,
    });
    const completedTaskIds = completedTaskDocs.map(c => c.taskId.toString());

    const tasksWithStatus = todayTasks.map((task) => ({
      _id:          task._id,
      type:         task.type,
      title:        task.title,
      productImage: task.productImage || '',  // for Rating tasks
      videoFile:    task.videoFile    || '',  // for Video tasks
      link:         task.link         || '',
      earning:      task.earning,
      day:          task.day || 1,
      completed:    completedTaskIds.includes(task._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      message: 'Tasks loaded successfully',
      data: tasksWithStatus,
      dayInfo: {
        currentDay,
        totalDays,
        allCompleted: false,
        completedDays: completedDayNumbers,
      },
    });
  } catch (error) {
    console.error('Get My Tasks Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading tasks' });
  }
};

// @desc    Complete a task (Rating or Video)
// @route   POST /api/tasks/:taskId/complete
// @access  Private
const completeTask = async (req, res) => {
  const taskId = req.params.taskId;
  const { stars } = req.body;

  if (!stars || stars < 1 || stars > 5) {
    return res.status(400).json({ success: false, message: 'Please provide rating stars between 1 and 5' });
  }

  try {
    if (!req.user.packageId) {
      return res.status(400).json({ success: false, message: 'Please subscribe to a package first' });
    }

    const pkg = await Package.findById(req.user.packageId);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Subscribed package not found' });
    }

    const task = pkg.tasks.id(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found in your current package' });
    }

    const taskDay = task.day || 1;

    // Already completed ever
    const alreadyCompleted = await TaskCompletion.findOne({
      userId: req.user._id,
      taskId: taskId,
    });
    if (alreadyCompleted) {
      return res.status(400).json({ success: false, message: 'You have already completed this task' });
    }

    // Daily limit check
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);

    const totalCompletionsToday = await TaskCompletion.countDocuments({
      userId: req.user._id,
      completedAt: { $gte: midnight },
    });

    if (totalCompletionsToday >= pkg.dailyTasks) {
      return res.status(400).json({
        success: false,
        message: `Daily task limit of ${pkg.dailyTasks} reached.`,
      });
    }

    // First task ever — for referral commission
    const totalUserCompletions = await TaskCompletion.countDocuments({ userId: req.user._id });
    const isFirstTaskCompletion = totalUserCompletions === 0;

    // Save completion
    const completion = new TaskCompletion({
      userId:    req.user._id,
      packageId: pkg._id,
      taskId:    task._id.toString(),
      taskTitle: task.title,
      taskType:  task.type,
      taskDay,
      stars:     parseInt(stars),
      earning:   task.earning,
      completedAt: new Date(),
    });
    await completion.save();

    // Update balance
    const user = await User.findById(req.user._id);
    user.balance      += task.earning;
    user.totalDeposit += task.earning;
    await user.save();

    await Transaction.create({
      userId: user._id,
      type:   'credit',
      amount: task.earning,
      label:  `Task Reward — ${task.title} (Day ${taskDay})`,
      method: 'System',
    });

    let commissionMessage = '';

    // Referral commission on first task
    if (isFirstTaskCompletion && user.referredBy) {
      const commissionAmount = pkg.price > 0 ? parseFloat((pkg.price * 0.10).toFixed(2)) : 50;
      const referrer = await User.findById(user.referredBy);
      if (referrer) {
        referrer.balance += commissionAmount;
        await referrer.save();

        await Transaction.create({
          userId: referrer._id,
          type:   'credit',
          amount: commissionAmount,
          label:  `Referral Commission — ${user.username} First Task`,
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

    // Check if all tasks for this day are done — both types
    const allDayTasks = pkg.tasks.filter(t => (t.day || 1) === taskDay);
    const completedDayTaskIds = await TaskCompletion.find({
      userId: req.user._id,
      packageId: pkg._id,
    }).distinct('taskId');

    const allDayDone = allDayTasks.every(t =>
      completedDayTaskIds.map(String).includes(t._id.toString())
    );

    return res.status(200).json({
      success: true,
      message: `Task submitted! You earned Rs ${task.earning}. ${commissionMessage}`,
      data: {
        balance:      user.balance,
        earning:      task.earning,
        dayCompleted: allDayDone,
        completedDay: taskDay,
      },
    });
  } catch (error) {
    console.error('Complete Task Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error completing task' });
  }
};

module.exports = {
  getMyTasks,
  completeTask,
  checkAndUpgradeUserLevel,
};