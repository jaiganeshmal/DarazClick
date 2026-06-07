// src/pages/dashboard/Wallet.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { FiClock, FiCheckCircle, FiArrowUpCircle } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Helper Formatter ──────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

// ─── Balance Row Card ─────────────────────────────────────────
const BalanceRow = ({ label, value, gradient }) => (
  <div
    className="flex items-center justify-between px-5 py-4 rounded-2xl"
    style={{ background: gradient }}
  >
    <span className="text-white font-semibold text-sm sm:text-base">{label}</span>
    <span className="text-white font-bold text-sm sm:text-base">
      {typeof value === "number" && value > 0 ? `Rs ${value.toLocaleString("en-PK", { minimumFractionDigits: 2 })}` : value}
    </span>
  </div>
);

// ─── Withdrawal Item ──────────────────────────────────────────
const WithdrawalItem = ({ item, isLast }) => {
  const statusStr = item.status || "pending";
  const isPending = statusStr.toLowerCase() === "pending";
  const displayStatus = statusStr.charAt(0).toUpperCase() + statusStr.slice(1);

  return (
    <>
      <div className="flex items-center justify-between py-4">
        {/* Icon */}
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl flex-shrink-0 ${
            isPending
              ? "bg-gradient-to-br from-orange-400 to-orange-500"
              : "bg-gradient-to-br from-emerald-400 to-green-500"
          }`}
        >
          {isPending ? <FiClock /> : <FiCheckCircle />}
        </div>

        {/* Info */}
        <div className="flex-1 ml-4">
          <p className="text-slate-800 font-bold text-sm sm:text-base">
            Rs {item.amount.toLocaleString("en-PK", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-slate-400 text-xs sm:text-sm mt-0.5">{formatDate(item.createdAt)}</p>
        </div>

        {/* Status Badge */}
        <span
          className={`text-xs sm:text-sm font-semibold px-3 py-1 rounded-full ${
            isPending
              ? "bg-amber-100 text-amber-600"
              : "bg-emerald-100 text-emerald-600"
          }`}
        >
          {displayStatus}
        </span>
      </div>

      {/* Divider */}
      {!isLast && <div className="h-px bg-slate-100" />}
    </>
  );
};

// ─── Main Wallet ──────────────────────────────────────────────
const Wallet = () => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(0);
  const [depositBalance, setDepositBalance] = useState(0);
  const [approvedWithdrawal, setApprovedWithdrawal] = useState(0);
  const [pendingWithdrawal, setPendingWithdrawal] = useState(0);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWalletData = async () => {
      try {
        const dashRes = await api.get("/user/dashboard");
        setBalance(dashRes.data.data.balance || 0);
        setDepositBalance(dashRes.data.data.totalDeposit || 0);

        const historyRes = await api.get("/withdrawal/history");
        const list = historyRes.data.data || [];
        setWithdrawals(list);

        // Compute sums
        const pendingSum = list
          .filter(w => (w.status || "").toLowerCase() === "pending")
          .reduce((sum, w) => sum + w.amount, 0);
        const approvedSum = list
          .filter(w => (w.status || "").toLowerCase() === "approved")
          .reduce((sum, w) => sum + w.amount, 0);

        setPendingWithdrawal(pendingSum);
        setApprovedWithdrawal(approvedSum);
      } catch (err) {
        console.error("Wallet data load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWalletData();
  }, []);

  if (loading) {
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex justify-center">
          <Skeleton width={128} height={36} borderRadius={8} />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton height={56} borderRadius={16} baseColor="#fce7f3" highlightColor="#fbcfe8" />
          <Skeleton height={56} borderRadius={16} baseColor="#f3e8ff" highlightColor="#e9d5ff" />
          <Skeleton height={56} borderRadius={16} baseColor="#e0f2fe" highlightColor="#bae6fd" />
          <Skeleton height={56} borderRadius={16} baseColor="#ede9fe" highlightColor="#ddd6fe" />
        </div>
        <Skeleton height={56} borderRadius={16} baseColor="#FFE8D6" highlightColor="#FFD0B5" />
        <div className="bg-white rounded-3xl px-5 py-5 shadow-sm flex flex-col gap-3">
          <Skeleton width={180} height={20} borderRadius={8} />
          <div className="h-px bg-slate-100" />
          {[1,2,3].map(i => <Skeleton key={i} height={60} borderRadius={12} />)}
        </div>
      </div>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5 sm:gap-6">

        {/* LOGO */}
        <div className="flex justify-center">
          <img
            src={logo}
            alt="DarazCLick"
            loading="lazy"
            className="w-32 sm:w-36 lg:w-40"
          />
        </div>

        {/* BALANCE ROWS */}
        <div className="flex flex-col gap-3">
          <BalanceRow
            label="Current Balance"
            value={balance}
            gradient="linear-gradient(135deg, #f43f5e 0%, #a855f7 100%)"
          />
          <BalanceRow
            label="DarazClick Balance"
            value={depositBalance === 0 ? "0" : depositBalance}
            gradient="linear-gradient(135deg, #a855f7 0%, #38bdf8 100%)"
          />
          <BalanceRow
            label="Approved Withdrawal"
            value={approvedWithdrawal}
            gradient="linear-gradient(135deg, #38bdf8 0%, #f43f5e 100%)"
          />
          <BalanceRow
            label="Pending Withdrawal"
            value={pendingWithdrawal}
            gradient="linear-gradient(135deg, #1e1b4b 0%, #4c1d95 100%)"
          />
        </div>

        {/* WITHDRAW BUTTON */}
        <button
          onClick={() => navigate("/dashboard/withdraw")}
          className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
 text-white font-bold text-base sm:text-lg shadow-lg shadow-orange-200 hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer border-none"
        >
          <FiArrowUpCircle className="text-xl" />
          Withdraw
        </button>

        {/* RECENT WITHDRAWALS */}
        <div className="bg-white rounded-3xl px-5 py-5 shadow-sm">

          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <FiClock className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base sm:text-lg">
                Recent Withdrawals
              </h3>
            </div>
            <button className="text-rose-500 font-semibold text-sm hover:underline cursor-pointer">
              View All
            </button>
          </div>

          {/* Divider */}
          <div className="h-px bg-slate-100 mb-1" />

          {/* List */}
          {withdrawals.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">
              No withdrawals yet
            </p>
          ) : (
            withdrawals.map((item, index) => (
              <WithdrawalItem
                key={item._id || item.id}
                item={item}
                isLast={index === withdrawals.length - 1}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Wallet;