import React, { useState, useEffect, Fragment } from "react";
import logo from "../../assets/logo.png";
import { useNavigate } from "react-router-dom";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FiBriefcase, FiSend, FiCheckSquare, FiAward,
  FiUsers, FiPlay, FiMessageCircle, FiGlobe,
  FiHeadphones, FiClock, FiShield,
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
  { id: 1, label: "Wallet", icon: <FiBriefcase />, path: "wallet", external: false, color: "#FF6B00" },
  { id: 2, label: "Withdraw", icon: <FiSend />, path: "withdraw", external: false, color: "#0EA5E9" },
  { id: 3, label: "Tasks", icon: <FiCheckSquare />, path: "tasks", external: false, color: "#E91E8C" },
  { id: 4, label: "Videos", icon: <FiPlay />, path: "videos", external: false, color: "#3B82F6" },
  { id: 5, label: "History", icon: <FiClock />, path: "history", external: false, color: "#A855F7" },
  { id: 6, label: "Support", icon: <FiHeadphones />, path: "support", external: false, color: "#FB923C" },
  { id: 7, label: "Community", icon: <FiGlobe />, path: "", external: true, color: "#2DD4BF" },
  { id: 8, label: "Channel", icon: <FiMessageCircle />, path: "", external: true, color: "#22C55E" },
  { id: 9, label: "Referral", icon: <FiUsers />, path: "referral", external: false, color: "#10B981" },
  { id: 10, label: "Certifications", icon: <FiShield />, path: "certifications", external: false, color: "#0D9488" },
];

const CENTER_ACTION = { label: "Packages", icon: <FiAward />, path: "packages", external: false, color: "#FBBF24" };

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
      <div style={{ position: "relative", width: "min(340px, 90vw)", aspectRatio: "1", margin: "1rem auto 0" }}>
        {/* Center circle */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
          <Skeleton width={82} height={82} borderRadius={999} />
        </div>
        {/* 9 outer circles */}
        {Array(10).fill(0).map((_, i) => {
          const angleDeg = -90 + (360 / 10) * i;
          const angleRad = (angleDeg * Math.PI) / 180;
          const xPct = 50 + 40.5 * Math.cos(angleRad);
          const yPct = 50 + 40.5 * Math.sin(angleRad);
          return (
            <div key={i} style={{
              position: "absolute",
              left: `calc(${xPct}% - 28px)`,
              top: `calc(${yPct}% - 28px)`,
            }}>
              <Skeleton width={56} height={56} borderRadius={999} />
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

// ─── Transaction Modal ────────────────────────────────────────
const TransactionModal = ({ onClose, balance, transactions = [] }) => {
  const totalIn = transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0);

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
              { label: "Total Received", value: `Rs ${totalIn.toLocaleString()}`, color: "text-emerald-300" },
              { label: "Total Withdrawn", value: `Rs ${totalOut.toLocaleString()}`, color: "text-rose-300" },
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
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold flex-shrink-0 ${tx.type === "credit"
                ? "bg-gradient-to-br from-[#10B981] to-[#059669]"
                : "bg-gradient-to-br from-[#FF6B00] to-[#FF4500]"
                }`}>
                {tx.type === "credit" ? "↓" : "↑"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-700 font-semibold text-sm truncate">{tx.label}</p>
                <p className="text-slate-400 text-xs mt-0.5">{formatDate(tx.createdAt)} · {formatTime(tx.createdAt)}</p>
              </div>
              <div className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-extrabold ${tx.type === "credit"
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
  const [index, setIndex] = useState(0);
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
                <span className="text-emerald-300 text-sm font-bold uppercase tracking-wide">Live</span>
              </div>
              <div className="w-px h-4 bg-white/30 flex-shrink-0 z-20" />
              <p className="text-white text-sm sm:text-base font-semibold py-2.5 px-4 flex-1 truncate z-20"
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

const CircularActions = ({ onNav }) => {
  const total = QUICK_ACTIONS.length;
  const [active, setActive] = useState(null);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "1rem 0",
      }}
    >
      <style>{`
  .action-icon-btn {
    transition: transform .3s ease;
  }

  .action-icon-btn:hover {
    transform: translate(-50%, -50%) scale(1.05) !important;
  }

  .action-icon-btn .icon-inner {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;

    transition: all .3s ease;
  }

  .action-icon-btn:hover .icon-inner {
    transform: translateY(-23px) scale(1.45);
      color: #4B5563;
    filter:
      drop-shadow(0 0 10px rgba(255,255,255,1))
      drop-shadow(0 4px 8px rgba(0,0,0,.30));
  }
      .action-icon-btn:hover .icon-inner,
.action-icon-btn:hover .icon-inner svg {
  color: #374151 !important;
}

  @keyframes glowPulse {
    0% {
      box-shadow:
        0 0 0 0px #FBBF2440,
        0 4px 20px #FBBF2440;
    }

    50% {
      box-shadow:
        0 0 0 12px #FBBF2415,
        0 4px 20px #FBBF2460;
    }

    100% {
      box-shadow:
        0 0 0 0px #FBBF2440,
        0 4px 20px #FBBF2440;
    }
  }

  .center-btn {
    animation: glowPulse 2s ease-in-out infinite;
    transition: transform .3s ease;
  }

  .center-btn:hover {
    transform: translate(-50%, -50%) scale(1.12);
  }

  @keyframes pulseGlow {
    0% {
      box-shadow: 0 0 0 0 rgba(255,255,255,.4);
    }

    50% {
      box-shadow: 0 0 0 10px rgba(255,255,255,0);
    }

    100% {
      box-shadow: 0 0 0 0 rgba(255,255,255,0);
    }
  }
`}</style>

      <div
        style={{
          position: "relative",
          width: "min(400px, 95vw)",
          aspectRatio: "1",
        }}
      >
        {/* Ring */}
        <svg
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 0,
          }}
          viewBox="0 0 340 340"
        >
          <circle
            cx="170"
            cy="170"
            r="138"
            fill="none"
            stroke="rgba(0,0,0,0.08)"
            strokeWidth="1.5"
            strokeDasharray="6 5"
          />
        </svg>

        {/* Center Button */}
        <button
          className="center-btn"
          onClick={() => onNav(CENTER_ACTION)}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "90px",
            height: "90px",
            background:
              "linear-gradient(135deg, #FBBF24, #F59E0B)",
            borderRadius: "50%",
            border: "none",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            cursor: "pointer",
            zIndex: 10,
            boxShadow:
              "0 0 0 10px #FBBF2418, 0 4px 20px #FBBF2440",
          }}
        >
          <FiAward
            style={{
              fontSize: "26px",
              color: "#fff",
            }}
          />

          <span
            style={{
              fontSize: "10px",
              fontWeight: 600,
              color: "#fff",
            }}
          >
            Packages
          </span>
        </button>

        {/* Outer Actions */}
        {QUICK_ACTIONS.map((item, i) => {
          const angleDeg = -90 + (360 / total) * i;
          const angleRad = (angleDeg * Math.PI) / 180;

          const radius = 40;

          const xPct =
            50 + radius * Math.cos(angleRad);

          const yPct =
            50 + radius * Math.sin(angleRad);

          return (
            <Fragment key={item.id}>
              <button
                className="action-icon-btn"
                onClick={() => {
                  setActive(item.id);
                  onNav(item);
                }}
                style={{
                  position: "absolute",
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  overflow: "visible",

                  width: "52px",
                  height: "52px",

                  background: item.color,
                  borderRadius: "50%",
                  border: "none",

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  transform:
                    active === item.id
                      ? "translate(-50%, -50%) scale(1.15)"
                      : "translate(-50%, -50%)",

                  zIndex:
                    active === item.id ? 20 : 5,

                  animation:
                    active === item.id
                      ? "pulseGlow 1.2s infinite"
                      : "none",

                  cursor: "pointer",
                }}
              >
                <span
                  className="icon-inner"
                  style={{
                    color: "#fff",
                    fontSize: "26px",
                    lineHeight: 1,
                  }}
                >
                  {item.icon}
                </span>
              </button>

              <div
                style={{
                  position: "absolute",
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  transform:
                    "translate(-50%, 38px)",

                  width: "70px",
                  textAlign: "center",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#222",
                }}
              >
                {item.label}
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────
const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [tickerNotifs, setTickerNotifs] = useState([]);
  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [links, setLinks] = useState({ channel: "", community: "" });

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
        const settingsRes = await api.get("/settings");
        const s = settingsRes.data.data || {};
        setLinks({
          channel: s.whatsappChannel || "",
          community: s.whatsappCommunity || "",
        });
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const handleNav = (item) => {
    if (item.label === "Channel" || item.label === "Community") {
      const url = item.label === "Channel" ? links.channel : links.community;
      if (!url) return alert("Link is not configured yet. Please contact support.");
      return window.open(url, "_blank", "noopener,noreferrer");
    }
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
            <CircularActions onNav={handleNav} />
          </div>
          {popups.length > 0 && <LoginPopup popups={popups} />}
        </div>
      )}
    </div>
  );
};

export default Dashboard;