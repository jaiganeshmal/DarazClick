// src/pages/dashboard/Withdraw.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { FiArrowUpCircle, FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const METHODS = [
  { value: "Easypaisa", label: "Easypaisa" },
  { value: "JazzCash", label: "JazzCash" },
];

// ─── Main Withdraw ────────────────────────────────────────────
const Withdraw = () => {
  const [method, setMethod] = useState("");
  const [accountTitle, setAccountTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState("");
  const [availableBalance, setAvailableBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dashLoading, setDashLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await api.get("/user/dashboard");
        setAvailableBalance(res.data.data.balance || 0);
      } catch (err) {
        console.error("Error loading balance:", err);
      } finally {
        setDashLoading(false);
      }
    };
    fetchBalance();
  }, []);

  const handleSubmit = async () => {
    if (!method) return setError("Please select a withdrawal method.");
    if (!accountTitle.trim()) return setError("Please enter account holder name.");
    if (!amount || Number(amount) <= 0) return setError("Please enter a valid amount.");
    if (Number(amount) < 100) return setError("Minimum withdrawal amount is Rs 100.");
    if (Number(amount) > availableBalance) return setError("Insufficient balance.");
    if (!account.trim()) return setError("Please enter an account number.");

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/withdrawal/request", {
        method,
        amount: Number(amount),
        account: account.trim(),
        accountTitle: accountTitle.trim(), 
      });
      setSuccess(res.data.message || "Withdrawal request submitted successfully!");
      setAmount("");
      setAccount("");
      setMethod("");
      setAccountTitle(""); 
      // Refresh balance
      setAvailableBalance(prev => prev - Number(amount));
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (dashLoading) {
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex justify-center">
          <Skeleton width={128} height={36} borderRadius={8} />
        </div>
        <div className="bg-white rounded-3xl px-5 py-6 shadow-sm flex flex-col gap-5">
          <Skeleton width={200} height={24} borderRadius={8} />
          <div className="h-px bg-slate-100" />
          <Skeleton height={52} borderRadius={16} />
          <Skeleton height={52} borderRadius={16} />
          <Skeleton height={52} borderRadius={16} />
          <Skeleton height={52} borderRadius={16} />
          <Skeleton height={56} borderRadius={16} baseColor="#FFE8D6" highlightColor="#FFD0B5" />
        </div>
        <Skeleton height={140} borderRadius={24} baseColor="#fff1f2" highlightColor="#ffe4e6" />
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

        {/* WITHDRAWAL FORM CARD */}
        <div className="bg-white rounded-3xl px-5 py-6 sm:px-7 sm:py-7 shadow-sm">

          {/* Card Header */}
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
              <FiArrowUpCircle className="text-rose-500 text-lg" />
            </div>
            <h2 className="text-slate-800 font-bold text-lg sm:text-xl">
              Withdrawal Form
            </h2>
          </div>

          <div className="flex flex-col gap-5 mt-5">

            {/* WITHDRAWAL METHOD */}
            <div className="flex flex-col gap-2">
              <label className="text-slate-700 font-semibold text-sm sm:text-base">
                Withdrawal Method
              </label>
              <div className="relative">
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full appearance-none h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm sm:text-base outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200 cursor-pointer"
                >
                  <option value="" disabled>
                    Select Withdrawal Method
                  </option>
                  {METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                {/* Custom arrow */}
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">
                  ⌃
                </div>
              </div>
            </div>

            {/* ACCOUNT TITLE */}
            <div className="flex flex-col gap-2">
              <label className="text-slate-700 font-semibold text-sm sm:text-base">
                Account Title / Holder Name
              </label>
              <input
                type="text"
                placeholder="Enter account holder name"
                value={accountTitle}
                onChange={(e) => setAccountTitle(e.target.value)}
                className="w-full h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm sm:text-base outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
              />
            </div>

            {/* ACCOUNT NUMBER */}
            <div className="flex flex-col gap-2">
              <label className="text-slate-700 font-semibold text-sm sm:text-base">
                Account / Phone Number
              </label>
              <input
                type="text"
                placeholder="Enter Easypaisa/JazzCash account number"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm sm:text-base outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
              />
            </div>

            {/* WITHDRAWAL AMOUNT */}
            <div className="flex flex-col gap-2">
              <label className="text-slate-700 font-semibold text-sm sm:text-base">
                Withdrawal Amount
              </label>
              <input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm sm:text-base outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
              />
              <p className="text-slate-400 text-xs sm:text-sm">
                Available: Rs {availableBalance.toFixed(2)}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                <p className="text-red-500 text-sm font-semibold">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-2">
                <FiCheckCircle className="text-emerald-500 flex-shrink-0" />
                <p className="text-emerald-600 text-sm font-semibold">{success}</p>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-base sm:text-lg shadow-lg shadow-orange-200 hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer border-none disabled:opacity-50"
            >
              <FiArrowUpCircle className="text-xl" />
              {loading ? "Loading..." : "Submit Withdrawal Request"}
            </button>

          </div>
        </div>

        {/* IMPORTANT NOTES */}
        <div className="bg-rose-50 border border-rose-200 rounded-3xl px-5 py-5 sm:px-6 sm:py-6">

          <div className="flex items-center gap-2 mb-3">
            <FiAlertTriangle className="text-amber-500 text-lg flex-shrink-0" />
            <h3 className="text-rose-600 font-bold text-base sm:text-lg">
              Important Notes
            </h3>
          </div>

          <ul className="flex flex-col gap-2">
            {[
              <>Withdrawal requests are processed within <strong>1-2 hours</strong></>,
              <>Minimum withdrawal amount is <strong>Rs 100</strong></>,
              "No processing fees on withdrawals",
              "Ensure your withdrawal details are correct",
            ].map((note, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-slate-600 text-sm sm:text-base"
              >
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
};

export default Withdraw;