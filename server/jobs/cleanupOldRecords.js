const cron = require("node-cron");

const Transaction = require("../models/Transaction");
const Withdrawal = require("../models/Withdrawal");
const PackagePurchaseRequest = require("../models/PackagePurchaseRequest");
const Referral = require("../models/Referral");
const TaskCompletion = require("../models/TaskCompletion");

const cleanupOldRecords = async () => {
  try {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const transactions = await Transaction.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
    });

    const withdrawals = await Withdrawal.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
    });

    const packageRequests = await PackagePurchaseRequest.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
    });

    const referrals = await Referral.deleteMany({
      createdAt: { $lt: ninetyDaysAgo },
    });

    const taskCompletions = await TaskCompletion.deleteMany({
      completedAt: { $lt: ninetyDaysAgo },
    });

    console.log("✅ Cleanup Completed");
    console.log("Transactions:", transactions.deletedCount);
    console.log("Withdrawals:", withdrawals.deletedCount);
    console.log("Package Requests:", packageRequests.deletedCount);
    console.log("Referrals:", referrals.deletedCount);
    console.log("Task Completions:", taskCompletions.deletedCount);

  } catch (error) {
    console.error("❌ Cleanup Error:", error);
  }
};

// Daily at 12:00 AM
cron.schedule("0 0 * * *", () => {
  console.log("⏰ Running Daily Cleanup...");
  cleanupOldRecords();
});

module.exports = cleanupOldRecords;