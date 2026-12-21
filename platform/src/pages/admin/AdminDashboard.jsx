import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FiUsers, FiCheckSquare, FiDollarSign, FiUserPlus,
  FiTrendingUp, FiClock, FiPackage, FiBell, FiZap,
  FiStar, FiPlay, FiArrowRight, FiAward,
} from "react-icons/fi";
import api from "../../services/api";

const QUICK_LINKS = [
  { title: "Manage Packages",    subtitle: "Add/edit packages & tasks",      icon: <FiPackage />,      path: "/admin/packages",          color: "from-rose-500 to-purple-600"   },
  { title: "Manage Tasks",       subtitle: "View all tasks overview",         icon: <FiCheckSquare />,  path: "/admin/tasks",              color: "from-violet-500 to-indigo-600" },
  { title: "Login Popups",       subtitle: "Set dashboard popups for users",  icon: <FiBell />,         path: "/admin/popups",             color: "from-amber-400 to-orange-500"  },
  { title: "Side Notifications", subtitle: "Manage ticker notifications",     icon: <FiZap />,          path: "/admin/notifications",      color: "from-cyan-400 to-blue-500"     },
  { title: "Withdraw Requests",  subtitle: "Approve or reject withdrawals",   icon: <FiDollarSign />,   path: "/admin/withdraw-requests",  color: "from-emerald-400 to-green-600" },
  { title: "Purchase Requests",  subtitle: "Approve package purchases",       icon: <FiPackage />,      path: "/admin/purchase-requests",  color: "from-pink-400 to-rose-500"     },
  { title: "Certifications",     subtitle: "Upload verification certificates", icon: <FiAward />,      path: "/admin/certifications",     color: "from-teal-400 to-emerald-600"  },
];

// ─── Skeleton ─────────────────────────────────────────────────
const AdminDashboardSkeleton = () => (
  <div className="flex flex-col gap-6">
    {/* Stats grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array(9).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <Skeleton width={56} height={56} borderRadius={16} />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton width={100} height={10} borderRadius={6} />
            <Skeleton width={60} height={24} borderRadius={8} />
          </div>
        </div>
      ))}
    </div>

    {/* Quick links */}
    <div>
      <Skeleton width={120} height={14} borderRadius={6} className="mb-3" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array(7).fill(0).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <Skeleton width={48} height={48} borderRadius={16} />
            <div className="flex flex-col gap-1.5 flex-1">
              <Skeleton width={120} height={12} borderRadius={6} />
              <Skeleton width={160} height={10} borderRadius={6} />
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Table skeletons */}
    {Array(3).fill(0).map((_, t) => (
      <div key={t} className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <Skeleton width={140} height={16} borderRadius={8} />
          <Skeleton width={60} height={14} borderRadius={6} />
        </div>
        <div className="px-6 py-3 bg-slate-50 flex gap-6">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} width={80} height={10} borderRadius={6} />)}
        </div>
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="px-6 py-4 border-t border-slate-50 flex gap-6 items-center">
            <Skeleton width={32} height={32} borderRadius={50} />
            {Array(3).fill(0).map((_, j) => <Skeleton key={j} width={100} height={12} borderRadius={6} />)}
          </div>
        ))}
      </div>
    ))}
  </div>
);

// ─── Components ───────────────────────────────────────────────
const StatCard = React.memo(({ stat }) => (
  <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl flex-shrink-0 shadow-lg ${stat.bg} ${stat.shadow}`}>
      {stat.icon}
    </div>
    <div>
      <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{stat.title}</p>
      <p className="text-slate-900 text-2xl font-extrabold mt-0.5">{stat.value}</p>
    </div>
  </div>
));

const StatusBadge = ({ status }) => {
  const styles = {
    active: "bg-emerald-100 text-emerald-600", Active: "bg-emerald-100 text-emerald-600",
    pending: "bg-amber-100 text-amber-600",    Pending: "bg-amber-100 text-amber-600",
    banned: "bg-red-100 text-red-500",         Banned: "bg-red-100 text-red-500",
    Approved: "bg-emerald-100 text-emerald-600", approved: "bg-emerald-100 text-emerald-600",
    Rejected: "bg-red-100 text-red-500",         rejected: "bg-red-100 text-red-500",
  };
  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${styles[status] || "bg-slate-100 text-slate-500"}`}>
      {status}
    </span>
  );
};

// ─── Main AdminDashboard ──────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats]                   = useState({});
  const [recentUsers, setRecentUsers]       = useState([]);
  const [recentWithdrawals, setRecentWithdrawals] = useState([]);
  const [recentTasks, setRecentTasks]       = useState([]);
  const [loading, setLoading]               = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes, withdrawRes, tasksRes] = await Promise.all([
          api.get("/admin/dashboard-stats"),
          api.get("/admin/users?page=1&limit=5"),
          api.get("/admin/withdrawals?page=1&limit=3"),
          api.get("/admin/task-history?page=1&limit=4"),
        ]);

        setStats(statsRes.data.data || {});

        const usersData = usersRes.data.data?.users ?? usersRes.data.data;
        setRecentUsers(Array.isArray(usersData) ? usersData : []);

        const withdrawData = withdrawRes.data.data?.withdrawals ?? withdrawRes.data.data;
        setRecentWithdrawals(Array.isArray(withdrawData) ? withdrawData : []);

        const tasksData = tasksRes.data.data?.completions ?? tasksRes.data.data;
        setRecentTasks(Array.isArray(tasksData) ? tasksData : []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const STATS_LIST = React.useMemo(() => [
    { id: 1, title: "Total Users",         value: stats.totalUsers           ?? "—", icon: <FiUsers />,       bg: "bg-gradient-to-br from-blue-400 to-blue-600",    shadow: "shadow-blue-200"    },
    { id: 2, title: "Active Users",         value: stats.activeUsers          ?? "—", icon: <FiTrendingUp />,  bg: "bg-gradient-to-br from-emerald-400 to-green-600",shadow: "shadow-emerald-200" },
    { id: 3, title: "Pending Requests",     value: stats.pendingPurchaseRequests         ?? "—", icon: <FiUserPlus />,    bg: "bg-gradient-to-br from-amber-400 to-orange-500", shadow: "shadow-amber-200"   },
    { id: 4, title: "Total Tasks Done",     value: stats.totalTaskCompletions ?? "—", icon: <FiCheckSquare />, bg: "bg-gradient-to-br from-violet-400 to-purple-600",shadow: "shadow-orange-200"  },
    { id: 5, title: "Pending Withdrawals",  value: stats.pendingWithdrawals   ?? "—", icon: <FiClock />,       bg: "bg-gradient-to-br from-rose-400 to-red-500",     shadow: "shadow-red-200"     },
    { id: 6, title: "Total Paid Out",       value: `Rs ${stats.totalWithdrawn ?? 0}`, icon: <FiDollarSign />,  bg: "bg-gradient-to-br from-indigo-400 to-indigo-600",shadow: "shadow-indigo-200"  },
    { id: 7, title: "Package Purchases",    value: stats.totalPackagePurchases ?? "—", icon: <FiPackage />,     bg: "bg-gradient-to-br from-pink-400 to-rose-500",    shadow: "shadow-pink-200"    },
    { id: 8, title: "Total Revenue",        value: `Rs ${stats.totalRevenue   ?? 0}`, icon: <FiBell />,        bg: "bg-gradient-to-br from-cyan-400 to-blue-500",    shadow: "shadow-cyan-200"    },
    { id: 9, title: "Total Referrals",      value: stats.totalReferrals       ?? "—", icon: <FiZap />,         bg: "bg-gradient-to-br from-yellow-400 to-amber-500", shadow: "shadow-yellow-200"  },
  ], [stats]);
  
  if (loading) return <AdminDashboardSkeleton />;

  return (
    <div className="flex flex-col gap-6">

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {STATS_LIST.map((stat) => <StatCard key={stat.id} stat={stat} />)}
      </div>

      {/* QUICK LINKS */}
      <div>
        <h3 className="text-slate-700 font-bold text-base mb-3 flex items-center gap-2">
          <FiArrowRight className="text-rose-500" /> Quick Access
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_LINKS.map((link) => (
            <button key={link.title} onClick={() => navigate(link.path)}
              className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer text-left w-full">
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${link.color} flex items-center justify-center text-white text-xl flex-shrink-0 shadow-md`}>
                {link.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 font-bold text-sm">{link.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{link.subtitle}</p>
              </div>
              <FiArrowRight className="text-slate-300 text-lg flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* RECENT TASKS */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FiCheckSquare className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Recent Tasks</h3>
          </div>
          <button onClick={() => navigate("/admin/task-history")} className="text-rose-500 text-sm font-semibold hover:underline cursor-pointer">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3">Task</th>
                <th className="text-left px-6 py-3">Type</th>
                <th className="text-left px-6 py-3">Package</th>
                <th className="text-left px-6 py-3">Earning</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-6 text-slate-400">No tasks yet</td></tr>
              ) : recentTasks.map((task, i) => (
                <tr key={task._id} className={`border-t border-slate-50 hover:bg-slate-50 transition-colors ${i%2===0?"":"bg-slate-50/40"}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${
                        task.taskType === "Rating" ? "bg-gradient-to-br from-amber-400 to-orange-500" : "bg-gradient-to-br from-blue-400 to-blue-600"
                      }`}>
                        {task.taskType === "Rating" ? <FiStar className="text-base" /> : <FiPlay className="text-base" />}
                      </div>
                      <span className="text-slate-800 font-semibold">{task.taskTitle}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      task.taskType === "Rating" ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                    }`}>{task.taskType}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2.5 py-1 rounded-full">{task.packageId?.name || "—"}</span>
                  </td>
                  <td className="px-6 py-4 text-emerald-600 font-bold">Rs {task.earning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECENT USERS */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FiUsers className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Recent Users</h3>
          </div>
          <button onClick={() => navigate("/admin/users")} className="text-rose-500 text-sm font-semibold hover:underline cursor-pointer">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3">Name</th>
                <th className="text-left px-6 py-3">Email</th>
                <th className="text-left px-6 py-3">Level</th>
                <th className="text-left px-6 py-3">Joined</th>
                <th className="text-left px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-6 text-slate-400">No users yet</td></tr>
              ) : recentUsers.map((user, i) => (
                <tr key={user._id} className={`border-t border-slate-50 hover:bg-slate-50 transition-colors ${i%2===0?"":"bg-slate-50/40"}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-purple-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {user.firstName?.[0] || "U"}
                      </div>
                      <span className="text-slate-800 font-semibold">{user.firstName} {user.lastName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2.5 py-1 rounded-full">Lv {user.level}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">
                    {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={user.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECENT WITHDRAWALS */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FiDollarSign className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Recent Withdrawals</h3>
          </div>
          <button onClick={() => navigate("/admin/withdraw-requests")} className="text-rose-500 text-sm font-semibold hover:underline cursor-pointer">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-6 py-3">User</th>
                <th className="text-left px-6 py-3">Amount</th>
                <th className="text-left px-6 py-3">Method</th>
                <th className="text-left px-6 py-3">Date</th>
                <th className="text-left px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentWithdrawals.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-6 text-slate-400">No withdrawals yet</td></tr>
              ) : recentWithdrawals.map((w, i) => (
                <tr key={w._id} className={`border-t border-slate-50 hover:bg-slate-50 transition-colors ${i%2===0?"":"bg-slate-50/40"}`}>
                  <td className="px-6 py-4 text-slate-800 font-semibold">{w.userId?.firstName} {w.userId?.lastName}</td>
                  <td className="px-6 py-4 text-slate-700 font-bold">Rs {w.amount}</td>
                  <td className="px-6 py-4 text-slate-500">{w.method}</td>
                  <td className="px-6 py-4 text-slate-400">
                    {new Date(w.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;