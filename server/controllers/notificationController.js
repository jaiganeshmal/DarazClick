const Notification = require('../models/Notification');
const Package = require('../models/Package');
const TaskCompletion = require('../models/TaskCompletion');
const TickerMessage = require('../models/TickerMessage');
const Transaction = require('../models/Transaction');

// @desc    Get active and contextual notifications for the user
// @route   GET /api/notifications/my
// @access  Private
const getMyNotifications = async (req, res) => {
  try {
    const user = req.user;
    const notifications = [];

    // 1. No package active
    if (!user.packageId) {
      notifications.push({
        _id: 'no_pkg_warning',
        type: 'no_package',
        trigger: 'system',
        icon: 'exclamation-triangle',
        title: 'No Active Subscription Package',
        message: 'You currently have no earning package active. Subscribe to a package now to start completing tasks and earning rewards!',
        active: true,
        createdAt: user.createdAt,
      });
    } else {
      // 2. Daily tasks availability
      const pkg = await Package.findById(user.packageId);
      if (pkg) {
        const midnight = new Date();
        midnight.setHours(0, 0, 0, 0);

        const totalCompletionsToday = await TaskCompletion.countDocuments({
          userId: user._id,
          completedAt: { $gte: midnight },
        });

        if (totalCompletionsToday < pkg.dailyTasks) {
          notifications.push({
            _id: 'tasks_available_alert',
            type: 'tasks_available',
            trigger: 'daily',
            icon: 'check-square',
            title: 'Daily Tasks Available!',
            message: `You have completed ${totalCompletionsToday}/${pkg.dailyTasks} tasks today. Finish your remaining tasks to claim your rewards!`,
            active: true,
            createdAt: new Date(),
          });
        }
      }
    }

    // 3. Welcome bonus (sirf jab bonus asal mein mila ho, last 48 hours)
    const recentBonus = await Transaction.findOne({
      userId: user._id,
      type: 'credit',
      label: /^welcome bonus/i,
      createdAt: { $gte: new Date(Date.now() - 48 * 60 * 60 * 1000) },
    });

    if (recentBonus) {
      notifications.push({
        _id: 'bonus_claimed_success',
        type: 'bonus',
        trigger: 'purchase',
        icon: 'gift',
        title: 'Welcome Bonus Credited!',
        message: `Rs ${recentBonus.amount} welcome bonus was credited to your balance. Start working now!`,
        active: true,
        createdAt: recentBonus.createdAt,
      });
    }

    // 4. Admin configured notifications
    const dbNotifications = await Notification.find({ active: true }).sort({ createdAt: -1 });

    const formattedDbNotifications = dbNotifications.map((notif) => ({
      _id: notif._id,
      type: notif.type,
      trigger: notif.trigger,
      icon: notif.icon,
      title: notif.title,
      message: notif.message,
      active: notif.active,
      createdAt: notif.createdAt,
    }));

    return res.status(200).json({
      success: true,
      message: 'Notifications loaded successfully',
      data: [...notifications, ...formattedDbNotifications],
    });
  } catch (error) {
    console.error('Get My Notifications Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading notifications' });
  }
};

const getActiveTickers = async (req, res) => {
  try {
    const tickers = await TickerMessage.find({ active: true }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: tickers });
  } catch (error) {
    console.error('Get Active Tickers Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading tickers' });
  }
};

module.exports = {
  getMyNotifications,
  getActiveTickers,
};