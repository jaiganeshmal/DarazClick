// src/pages/dashboard/History.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import {
  FiClock, FiStar, FiPlay,
  FiArrowDownCircle, FiArrowUpCircle,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const STATUS_STYLES = {
  Completed: "bg-emerald-100 text-emerald-600",
  Approved: "bg-blue-100 text-blue-600",
  Pending: "bg-amber-100 text-amber-500",
  Rejected: "bg-red-100 text-red-500",
  credit: "bg-emerald-100 text-emerald-600",
  debit: "bg-rose-100 text-rose-500",
};

const TABS = ["All", "Tasks", "Withdrawals"];

// ─── Star Display ─────────────────────────────────────────────
const StarDisplay = ({ stars }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <FiStar
        key={s}
        className={`text-xs ${s <= stars ? "text-amber-400" : "text-slate-200"}`}
        style={{ fill: s <= stars ? "#fbbf24" : "none" }}
      />
    ))}
  </div>
);

// ─── History Item ─────────────────────────────────────────────
const HistoryItem = ({ item }) => {
  const isDeposit = item.type === "credit";
  const isWithdraw = item.type === "debit";
  const isTask = item.label?.toLowerCase().includes("task") || item.label?.toLowerCase().includes("rating") || item.label?.toLowerCase().includes("video");
  const isRating = item.label?.toLowerCase().includes("rating");

  const date = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  const time = item.createdAt
    ? new Date(item.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div className="flex items-center gap-4 py-4 border-b border-slate-50 last:border-0">

      {/* Icon */}
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white flex-shrink-0 ${isWithdraw
          ? "bg-gradient-to-br from-rose-400 to-red-500"
          : isRating
            ? "bg-gradient-to-br from-amber-400 to-orange-500"
            : "bg-gradient-to-br from-blue-400 to-blue-600"
        }`}>
        {isWithdraw
          ? <FiArrowUpCircle className="text-xl" />
          : isRating
            ? <FiStar className="text-xl" />
            : <FiPlay className="text-xl" />
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-slate-800 font-semibold text-sm truncate">{item.label}</p>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {item.method && (
            <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2 py-0.5 rounded-full">
              {item.method}
            </span>
          )}
          <span className="text-slate-400 text-xs">{date} · {time}</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <span className={`font-extrabold text-base ${isDeposit ? "text-emerald-600" : "text-rose-500"}`}>
          {isDeposit ? "+" : "-"}Rs {item.amount}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${STATUS_STYLES[item.type] || "bg-slate-100 text-slate-400"}`}>
          {isDeposit ? "Credited" : "Debited"}
        </span>
      </div>
    </div>
  );
};

// ─── Main History ─────────────────────────────────────────────
const History = () => {
  const [activeTab, setTab] = useState("All");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/user/transactions");
        setHistory(res.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filtered = history.filter((h) => {
    if (activeTab === "Tasks") {
      return h.label?.toLowerCase().includes("task") ||
        h.label?.toLowerCase().includes("rating") ||
        h.label?.toLowerCase().includes("video") ||
        h.label?.toLowerCase().includes("reward");
    }
    if (activeTab === "Withdrawals") {
      return h.label?.toLowerCase().includes("withdraw");
    }
    return true;
  });

  const totalEarned = history.filter(h => h.type === "credit").reduce((s, h) => s + h.amount, 0);
  const totalWithdrawn = history.filter(h => h.type === "debit").reduce((s, h) => s + h.amount, 0);
  const tasksCompleted = history.filter(h =>
    h.label?.toLowerCase().includes("task") ||
    h.label?.toLowerCase().includes("reward")
  ).length;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">

        {/* LOGO */}
        <div className="flex justify-center">
          <img src={logo} alt="DarazCLick" loading="lazy" className="w-32 sm:w-36" />
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Tasks Done", value: tasksCompleted, color: "text-[#FF6B00]", bg: "bg-purple-50" },
            { label: "Total Earned", value: `Rs ${totalEarned}`, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Withdrawn", value: `Rs ${totalWithdrawn}`, color: "text-rose-500", bg: "bg-rose-50" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-4 py-4 flex flex-col gap-1`}>
              <p className="text-slate-400 text-xs font-semibold">{s.label}</p>
              <p className={`${s.color} font-extrabold text-base sm:text-lg`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* TABS + LIST */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">

          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {TABS.map((tab) => (
              <button key={tab} onClick={() => setTab(tab)}
                className={`flex-1 py-3.5 text-sm font-semibold transition-all cursor-pointer border-b-2 ${activeTab === tab
                    ? "border-purple-500 text-[#FF6B00]"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}>
                {tab}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="px-5">
            {loading ? (
              <div className="flex flex-col gap-3 py-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center gap-4 py-2">
                    <Skeleton width={48} height={48} borderRadius={16} />
                    <div className="flex-1">
                      <Skeleton width="60%" height={14} borderRadius={6} />
                      <Skeleton width="40%" height={11} borderRadius={6} style={{ marginTop: 6 }} />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Skeleton width={70} height={14} borderRadius={6} />
                      <Skeleton width={50} height={18} borderRadius={99} />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12">
                <FiClock className="text-slate-200 text-5xl" />
                <p className="text-slate-400 text-sm">No history yet</p>
              </div>
            ) : (
              filtered.map((item) => (
                <HistoryItem key={item._id} item={item} />
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default History;