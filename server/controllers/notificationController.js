const Notification = require('../models/Notification');
const Package = require('../models/Package');
const TaskCompletion = require('../models/TaskCompletion');
const TickerMessage = require('../models/TickerMessage');

// @desc    Get active and contextual notifications for the user
// @route   GET /api/notifications/my
// @access  Private
const getMyNotifications = async (req, res) => {
  try {
    const user = req.user;
    const notifications = [];

    // 1. Contextual Notification: If user doesn't have a package active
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
      // Fetch details of user's package
      const pkg = await Package.findById(user.packageId);
      if (pkg) {
        // 2. Contextual Notification: Daily Tasks Availability warning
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

    // 3. Contextual Notification: Welcome Bonus active notification (if recently claimed within 48h)
    if (user.welcomeBonusReceived && user.packagePurchasedAt) {
      const differenceInMs = Date.now() - new Date(user.packagePurchasedAt).getTime();
      const differenceInHours = differenceInMs / (1000 * 60 * 60);

      if (differenceInHours <= 48) {
        notifications.push({
          _id: 'bonus_claimed_success',
          type: 'bonus',
          trigger: 'purchase',
          icon: 'gift',
          title: 'Welcome Bonus Credited!',
          message: 'Your package welcome bonus was credited directly to your balance. Start working now!',
          active: true,
          createdAt: user.packagePurchasedAt,
        });
      }
    }

    // 4. Fetch general active notifications configured by admin
    const dbNotifications = await Notification.find({ active: true })
      .sort({ createdAt: -1 });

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

    // Compounded array
    const allNotifications = [...notifications, ...formattedDbNotifications];

    return res.status(200).json({
      success: true,
      message: 'Notifications loaded successfully',
      data: allNotifications,
    });
  } catch (error) {
    console.error('Get My Notifications Error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error loading notifications' });
  }
};

const getActiveTickers = async (req, res) => {
  try {
    const tickers = await TickerMessage.find({ active: true }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: tickers,
    });
  } catch (error) {
    console.error('Get Active Tickers Error:', error);
    return res.status(500).json({ success: false, message: 'Server error loading tickers' });
  }
};

module.exports = {
  getMyNotifications,
  getActiveTickers,
};
