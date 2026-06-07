// src/pages/dashboard/Dashboard.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { useNavigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FiBriefcase, FiSend, FiCheckSquare, FiAward,
  FiUsers, FiPlay, FiMessageCircle, FiGlobe,
  FiHeadphones, FiClock,
} from "react-icons/fi";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import LoginPopup from "./LoginPopup";

// ─── Helper Formatter ──────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
};

const QUICK_ACTIONS = [
  { id: 1,  label: "Wallet",    icon: <FiBriefcase />,    path: "wallet",    external: false, shadow: "shadow-red-200",    bg: "bg-gradient-to-br from-[#FF6B00] to-[#FF4500]"      },
  { id: 2,  label: "Withdraw",  icon: <FiSend />,         path: "withdraw",  external: false, shadow: "shadow-blue-200",   bg: "bg-gradient-to-br from-[#0EA5E9] to-[#2563EB]"      },
  { id: 3,  label: "Tasks",     icon: <FiCheckSquare />,  path: "tasks",     external: false, shadow: "shadow-[#FF6B00]/20", bg: "bg-gradient-to-br from-[#E91E8C] to-[#7B2FF7]" },
  { id: 4,  label: "Rewards",   icon: <FiAward />,        path: "rewards",   external: false, shadow: "shadow-amber-200",  bg: "bg-gradient-to-br from-[#FBBF24] to-[#F59E0B]"  },
  { id: 5,  label: "Referral",  icon: <FiUsers />,        path: "referral",  external: false, shadow: "shadow-emerald-200",bg: "bg-gradient-to-br from-[#10B981] to-[#059669]" },
  { id: 6,  label: "Videos",    icon: <FiPlay />,         path: "videos",    external: false, shadow: "shadow-blue-200",   bg: "bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8]"     },
  { id: 7,  label: "Channel",   icon: <FiMessageCircle />,path: "https://whatsapp.com/channel/your-channel-link-here", external: true, shadow: "shadow-green-200", bg: "bg-gradient-to-br from-[#22C55E] to-[#16A34A]"  },
  { id: 8,  label: "Community", icon: <FiGlobe />,        path: "https://chat.whatsapp.com/your-group-link-here",      external: true, shadow: "shadow-teal-200",  bg: "bg-gradient-to-br from-[#2DD4BF] to-[#059669]" },
  { id: 9,  label: "Support",   icon: <FiHeadphones />,   path: "support",   external: false, shadow: "shadow-[#FF6B00]/20", bg: "bg-gradient-to-br from-[#FB923C] to-[#EA580C]"},
  { id: 10, label: "History",   icon: <FiClock />,        path: "history",   external: false, shadow: "shadow-indigo-200", bg: "bg-gradient-to-br from-[#A855F7] to-[#7B2FF7]"},
];

// ─── Dashboard Skeleton ───────────────────────────────────────
const DashboardSkeleton = () => (
  <div className="w-full max-w-md sm:max-w-xl lg:max-w-4xl xl:max-w-5xl mx-auto flex flex-col gap-4 sm:gap-5 lg:gap-6">

    {/* Logo */}
    <Skeleton width={112} height={36} borderRadius={8} />

    {/* Announcement bar */}
    <Skeleton height={52} borderRadius={16} />

    {/* Balance card */}
    <Skeleton height={160} borderRadius={20} baseColor="#FFE8D6" highlightColor="#FFD0B5" />

    {/* Quick Actions label */}
    <div>
      <Skeleton width={120} height={12} borderRadius={6} />
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 mt-3">
        {Array(10).fill(0).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl flex flex-col items-center gap-2.5 py-5 px-2 shadow-md">
            <Skeleton width={56} height={56} borderRadius={16} />
            <Skeleton width={50} height={12} borderRadius={6} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Transaction Modal ────────────────────────────────────────
const TransactionModal = ({ onClose, balance, transactions = [] }) => {
  const totalIn  = transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === "debit").reduce((s, t)  => s + t.amount, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        <div className="relative bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] px-6 pt-5 pb-6">
          <button onClick={onClose}
            className="absolute right-5 top-5 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white/80 hover:bg-white/30 cursor-pointer transition-all text-sm font-bold">
            ✕
          </button>
          <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-1">Wallet Overview</p>
          <h3 className="text-white font-extrabold text-2xl">My Transactions</h3>

          <div className="bg-white/15 rounded-2xl px-5 py-4 mt-4 flex items-center justify-between">
            <div>
              <p className="text-white/60 text-xs font-semibold">Current Balance</p>
              <p className="text-white font-extrabold text-2xl mt-0.5">Rs {balance.toFixed(2)}</p>
            </div>
            <div className="text-3xl">💳</div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { label: "Total Received",  value: `Rs ${totalIn.toLocaleString()}`,  color: "text-emerald-300" },
              { label: "Total Withdrawn", value: `Rs ${totalOut.toLocaleString()}`, color: "text-rose-300"    },
            ].map(s => (
              <div key={s.label} className="bg-white/15 rounded-2xl px-3 py-3 text-center">
                <p className="text-white/60 text-xs font-semibold mb-1">{s.label}</p>
                <p className={`${s.color} font-extrabold text-sm`}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 pt-4 pb-2 flex items-center justify-between">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Recent Activity</p>
          <span className="bg-[#FFF8F5] text-slate-400 text-xs font-semibold px-2.5 py-1 rounded-full">
            {transactions.length} records
          </span>
        </div>

        <div className="max-h-64 overflow-y-auto px-5 pb-3 flex flex-col gap-2">
          {transactions.map((tx) => (
            <div key={tx._id || tx.id}
              className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold flex-shrink-0 ${
                tx.type === "credit"
                  ? "bg-gradient-to-br from-[#10B981] to-[#059669]"
                  : "bg-gradient-to-br from-[#FF6B00] to-[#FF4500]"
              }`}>
                {tx.type === "credit" ? "↓" : "↑"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-700 font-semibold text-sm truncate">{tx.label}</p>
                <p className="text-slate-400 text-xs mt-0.5">{formatDate(tx.createdAt)} · {formatTime(tx.createdAt)}</p>
              </div>
              <div className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-extrabold ${
                tx.type === "credit"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-500"
              }`}>
                {tx.type === "credit" ? "+" : "−"}Rs {tx.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-slate-100">
          <button onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg shadow-[#FF6B00]/20">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Announcement Bar ─────────────────────────────────────────
const AnnouncementBar = ({ text }) => (
  <div className="flex items-center gap-3 bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] rounded-2xl px-4 py-3 overflow-hidden">
    <div className="min-w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg flex-shrink-0">📣</div>
    <div className="overflow-hidden flex-1">
      <p className="text-white font-semibold text-sm sm:text-base whitespace-nowrap"
        style={{ display: "inline-block", animation: "marquee 14s linear infinite" }}>
        {text}
      </p>
    </div>
    <style>{`@keyframes marquee{0%{transform:translateX(100vw)}100%{transform:translateX(-100%)}}`}</style>
  </div>
);

// ─── Balance Card ─────────────────────────────────────────────
const BalanceCard = ({ balance, username, tickerNotifs = [], transactions = [] }) => {
  const [index, setIndex]     = useState(0);
  const [visible, setVisible] = useState(true);
  const [showModal, setModal] = useState(false);

  useEffect(() => {
    if (tickerNotifs.length === 0) return;
    const iv = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex(p => (p + 1) % tickerNotifs.length);
        setVisible(true);
      }, 400);
    }, 3500);
    return () => clearInterval(iv);
  }, [tickerNotifs]);

  return (
    <>
      {showModal && <TransactionModal onClose={() => setModal(false)} balance={balance} transactions={transactions} />}

      <div
        onClick={() => setModal(true)}
        className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-2xl lg:rounded-3xl px-6 py-6 lg:px-8 lg:py-7 shadow-xl shadow-[#FF6B00]/20 cursor-pointer hover:opacity-95 active:scale-[0.99] transition-all duration-200 select-none"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs sm:text-sm mb-1 font-medium">Available Balance</p>
            <h2 className="text-white text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Rs {balance.toFixed(2)}
            </h2>
            <p className="text-white/55 text-xs sm:text-sm mt-1.5 font-medium">{username}</p>
          </div>
          <div className="w-14 h-14 lg:w-16 lg:h-16 bg-white/15 rounded-2xl flex items-center justify-center text-2xl lg:text-3xl flex-shrink-0 border border-white/20">
            💳
          </div>
        </div>

        {tickerNotifs.length > 0 && (
          <div className="mt-4 relative overflow-hidden" style={{ borderRadius: "14px" }}>
            <div className="absolute inset-0 rounded-[14px]" style={{ background: "rgba(255,255,255,0.12)" }} />
            <div className="relative flex items-center gap-0 overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-12 z-10 pointer-events-none"
                style={{ background: "linear-gradient(to right, rgba(255,255,255,0.12) 0%, transparent 100%)" }} />
              <div className="absolute right-0 top-0 h-full w-12 z-10 pointer-events-none"
                style={{ background: "linear-gradient(to left, rgba(255,255,255,0.12) 0%, transparent 100%)" }} />
              <div className="flex items-center gap-1.5 pl-4 pr-3 py-2.5 flex-shrink-0 z-20">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                <span className="text-emerald-300 text-xs font-bold uppercase tracking-wide">Live</span>
              </div>
              <div className="w-px h-4 bg-white/30 flex-shrink-0 z-20" />
              <p className="text-white text-xs sm:text-sm font-medium py-2.5 px-4 flex-1 truncate z-20"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateY(0)" : "translateY(5px)",
                  transition: "opacity 0.4s ease, transform 0.4s ease",
                }}>
                {tickerNotifs[index]}
              </p>
            </div>
          </div>
        )}

        <p className="text-white/30 text-xs text-right mt-2">Tap to view transactions →</p>
      </div>
    </>
  );
};

// ─── Action Card ──────────────────────────────────────────────
const ActionCard = ({ item, onClick }) => (
  <button onClick={() => onClick(item)}
    className="bg-white rounded-2xl flex flex-col items-center gap-2.5 py-5 px-2 sm:py-6 lg:py-7 cursor-pointer border-none w-full shadow-md hover:-translate-y-1 hover:shadow-lg active:scale-95 transition-all duration-200">
    <div className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl flex items-center justify-center text-white text-xl sm:text-2xl lg:text-3xl shadow-lg ${item.bg} ${item.shadow}`}>
      {item.icon}
    </div>
    <span className="text-slate-800 font-semibold text-xs sm:text-sm lg:text-base">{item.label}</span>
  </button>
);

// ─── Main Dashboard ───────────────────────────────────────────
const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [tickerNotifs, setTickerNotifs] = useState([]);
  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const dashRes = await api.get("/user/dashboard");
        setBalance(dashRes.data.data.balance || 0);
        setTransactions(dashRes.data.data.recentTransactions || []);

        const notifRes = await api.get("/notifications");
        const activeTickers = (notifRes.data.data || []).map(t => t.text);
        setTickerNotifs(activeTickers.length > 0 ? activeTickers : [
          "Ali H. · Rs 2,400 withdrawn successfully via Easypaisa",
          "Sara K. · Earned Rs 500 from tasks today",
          "Usman T. · Joined Bronze Package · Level 1",
          "Bilal A. · Rs 1,000 withdrawn via JazzCash",
          "Fatima N. · Referral bonus Rs 300 credited",
        ]);

        const popupRes = await api.get("/popups");
        setPopups(popupRes.data.data || []);
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleNav = (item) => {
    if (item.external) window.open(item.path, "_blank");
    else navigate(`/dashboard/${item.path}`);
  };

  const username = user?.username || "Guest";
  const announcementText = "🎉 Welcome to DarazCLick! Complete tasks, watch videos and earn daily rewards!";

  return (
    <div className="min-h-screen bg-white px-4 py-5 sm:px-6 sm:py-7 lg:px-12 lg:py-10 font-sans">
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-4xl xl:max-w-5xl mx-auto flex flex-col gap-4 sm:gap-5 lg:gap-6">
          <img src={logo} alt="Daraz CLick" loading="lazy" className="w-28 sm:w-32 lg:w-40" />
          <AnnouncementBar text={announcementText} />
          <BalanceCard balance={balance} username={username} tickerNotifs={tickerNotifs} transactions={transactions} />
          <div>
            <p className="text-xs font-bold tracking-widest text-[#FF6B00]/60 uppercase mb-3">Quick Actions</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {QUICK_ACTIONS.map((item) => (
                <ActionCard key={item.id} item={item} onClick={handleNav} />
              ))}
            </div>
          </div>
          {popups.length > 0 && <LoginPopup popups={popups} />}
        </div>
      )}
    </div>
  );
};

export default Dashboard;