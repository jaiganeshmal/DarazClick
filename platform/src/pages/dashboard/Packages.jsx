import React, { useState, useEffect } from "react";
import {
  FiAward, FiUsers, FiZap,
  FiLock, FiCheckCircle, FiGift,
  FiX, FiUpload, FiClock, FiAlertCircle,
} from "react-icons/fi";
import logo from "../../assets/logo.png";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

// ─── Payment Modal ────────────────────────────────────────────
const PaymentModal = ({ pkg, onClose, onSubmitted, settings }) => {
  if (!pkg) return null;

  const [paymentMethod, setPaymentMethod] = useState("Easypaisa");
  const [paymentAccount, setPaymentAccount] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProofFile(file);
      setProofPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!paymentAccount.trim()) {
      toast.error("Please enter your payment account number.");
      return;
    }

    if (!transactionId.trim()) {
      toast.error("Please enter the transaction ID.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("packageId", pkg._id);
      formData.append("paymentMethod", paymentMethod);
      formData.append("paymentAccount", paymentAccount);
      formData.append("transactionId", transactionId.trim());
      if (proofFile) formData.append("paymentProof", proofFile);

      await api.post("/package-requests/submit", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onSubmitted(pkg);
    } catch (err) {
      toast.error(err.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Dynamic payment number from settings
  const paymentNumber = paymentMethod === "Easypaisa"
    ? settings?.easypaisaNumber
    : settings?.jazzcashNumber;
  const paymentName = paymentMethod === "Easypaisa"
    ? settings?.easypaisaName
    : settings?.jazzcashName;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r ${pkg.color} px-6 py-5`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
                Complete Payment
              </p>
              <h3 className="text-white font-extrabold text-2xl mt-0.5">{pkg.name}</h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white cursor-pointer hover:bg-white/30"
            >
              <FiX className="text-sm" />
            </button>
          </div>
          <div className="mt-3 bg-white/20 rounded-2xl px-4 py-3 flex items-center justify-between">
            <span className="text-white/80 text-sm font-semibold">Package Price</span>
            <span className="text-white font-extrabold text-xl">
              Rs {pkg.price?.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-5 flex flex-col gap-4">

          {/* Payment Method */}
          <div>
            <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wide">
              Payment Method
            </p>
            <div className="flex gap-3">
              {["Easypaisa", "JazzCash"].map((method) => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`flex-1 py-2.5 rounded-2xl text-sm font-bold border-2 transition-all cursor-pointer ${paymentMethod === method
                    ? "border-orange-500 bg-orange-50 text-orange-600"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3">
            <p className="text-blue-700 text-xs font-semibold mb-2">Payment Instructions</p>
            <p className="text-blue-600 text-sm leading-relaxed mb-2">
              Send <span className="font-bold">Rs {pkg.price?.toLocaleString()}</span> to our {paymentMethod}:
            </p>
            {/* Number + Name box */}
            <div className="bg-white border border-blue-200 rounded-xl px-3 py-2.5 mb-2">
              <p className="text-slate-800 font-extrabold text-base tracking-wide">
                {paymentNumber || "—"}
              </p>
              {paymentName && (
                <p className="text-slate-500 text-xs font-semibold mt-0.5">
                  Account Name: <span className="text-slate-700">{paymentName}</span>
                </p>
              )}
            </div>
            <p className="text-blue-600 text-xs">
              After sending, fill your number below and upload the screenshot.
            </p>
          </div>

          {/* Account Number */}
          <div>
            <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wide">
              Your {paymentMethod} Number
            </p>
            <input
              type="tel"
              placeholder="03XX-XXXXXXX"
              value={paymentAccount}
              onChange={(e) => setPaymentAccount(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-orange-400 transition-all"
            />
          </div>

          <div>
            <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wide">
              Transaction ID
            </p>
            <input
              type="text"
              placeholder="e.g. TXN123456789"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-orange-400 transition-all"
            />
            <p className="text-slate-400 text-xs mt-1.5">
              Found in your payment app's transaction history/receipt
            </p>
          </div>

          {/* Screenshot Upload */}
          <div>
            <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wide">
              Payment Screenshot
            </p>
            <label className="w-full border-2 border-dashed border-slate-200 rounded-2xl px-4 py-4 flex flex-col items-center gap-2 cursor-pointer hover:border-orange-400 transition-all">
              <FiUpload className="text-slate-400 text-2xl" />
              <span className="text-slate-400 text-xs text-center">
                {proofFile ? proofFile.name : "Tap to upload screenshot"}
              </span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
            {proofPreview && (
              <img
                src={proofPreview}
                alt="Payment proof"
                loading="lazy"
                className="mt-3 w-full rounded-2xl object-cover border border-slate-200"
                style={{ maxHeight: "140px" }}
              />
            )}
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3.5 rounded-2xl bg-gradient-to-r ${pkg.color} text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg disabled:opacity-60`}
          >
            {loading ? "Submitting..." : "Submit Payment Request"}
          </button>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold text-sm hover:bg-slate-200 cursor-pointer transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Refund Modal ─────────────────────────────────────────────
const RefundModal = ({ pkg, onClose, onSubmitted }) => {
  const [method, setMethod] = useState("Easypaisa");
  const [accountTitle, setAccountTitle] = useState("");
  const [account, setAccount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!accountTitle.trim()) return toast.error("Please enter account title.");
    if (!account.trim()) return toast.error("Please enter your account number.");
    setLoading(true);
    try {
      const res = await api.post("/refunds/submit", {
        payoutMethod: method,
        accountTitle: accountTitle.trim(),
        account: account.trim(),
      });
      toast.success("Refund request submitted!");
      onSubmitted(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Refund request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.55)" }} onClick={onClose}>
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()} style={{ maxHeight: "90vh", overflowY: "auto" }}>
        <div className="bg-gradient-to-r from-rose-500 to-red-600 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Request Refund</p>
              <h3 className="text-white font-extrabold text-2xl mt-0.5">{pkg.name}</h3>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white cursor-pointer hover:bg-white/30">
              <FiX className="text-sm" />
            </button>
          </div>
          <div className="mt-3 bg-white/20 rounded-2xl px-4 py-3 flex items-center justify-between">
            <span className="text-white/80 text-sm font-semibold">Refund Amount</span>
            <span className="text-white font-extrabold text-xl">Rs {pkg.price?.toLocaleString()}</span>
          </div>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <p className="text-amber-700 text-xs leading-relaxed">
              After the refund is approved, your package, tasks, progress and balance will be cleared and your
              account will start fresh. You can buy a plan again later.
            </p>
          </div>

          <div>
            <p className="text-slate-600 text-xs font-semibold mb-2 uppercase tracking-wide">Send Refund To</p>
            <div className="flex gap-3">
              {["Easypaisa", "JazzCash"].map((m) => (
                <button key={m} onClick={() => setMethod(m)}
                  className={`flex-1 py-2.5 rounded-2xl text-sm font-bold border-2 transition-all cursor-pointer ${method === m
                    ? "border-orange-500 bg-orange-50 text-orange-600"
                    : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <input type="text" placeholder="Account title / holder name" value={accountTitle}
            onChange={(e) => setAccountTitle(e.target.value)}
            className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-orange-400 transition-all" />
          <input type="tel" placeholder="03XX-XXXXXXX" value={account}
            onChange={(e) => setAccount(e.target.value)}
            className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-800 outline-none focus:border-orange-400 transition-all" />

          <button onClick={handleSubmit} disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg disabled:opacity-60">
            {loading ? "Submitting..." : "Confirm Refund Request"}
          </button>
          <button onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold text-sm hover:bg-slate-200 cursor-pointer transition-all">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Request Submitted Modal ──────────────────────────────────
const SubmittedModal = ({ pkg, onClose }) => {
  if (!pkg) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`bg-gradient-to-r ${pkg.color} px-6 py-8 flex flex-col items-center gap-3`}>
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
            <FiClock className="text-white text-4xl" />
          </div>
          <h3 className="text-white font-extrabold text-2xl">Request Submitted!</h3>
          <p className="text-white/80 text-sm">
            Your payment request for {pkg.name} is under review
          </p>
        </div>
        <div className="px-6 py-5 flex flex-col gap-3">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <FiClock className="text-amber-500 text-2xl flex-shrink-0" />
            <div className="text-left">
              <p className="text-amber-600 text-xs font-semibold">Pending Admin Approval</p>
              <p className="text-amber-700 font-bold text-sm mt-0.5">
                You'll be notified once approved
              </p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">
            Payment submitted successfully. Your package is currently pending verification. The verification process may take up to 2 hours. Once verified, your package will be activated automatically. Thank you for your patience.
          </p>
          <button
            onClick={onClose}
            className={`w-full py-3.5 rounded-2xl bg-gradient-to-r ${pkg.color} text-white font-bold text-sm hover:opacity-90 cursor-pointer`}
          >
            Okay, Got It
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Package color map ────────────────────────────────────────
const LEVEL_COLORS = {
  0: "from-slate-500 to-slate-700",
  1: "from-[#FF6B00] to-[#E91E8C]",
  2: "from-slate-400 to-slate-500",
  3: "from-yellow-400 to-amber-500",
  4: "from-cyan-500 to-blue-600",
  5: "from-[#7B2FF7] to-[#E91E8C]",
};

// ─── Main Packages ─────────────────────────────────────────────
const Packages = () => {
  const [user, setUser] = useState({ level: 0, referrals: 0, balance: 0 });
  const [packages, setPackages] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [settings, setSettings] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null);
  const [submittedModal, setSubmitted] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refund, setRefund] = useState(null);
  const [refundModal, setRefundModal] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, pkgRes, reqRes, settingsRes, refundRes] = await Promise.all([
          api.get("/user/dashboard"),
          api.get("/packages"),
          api.get("/package-requests/my"),
          api.get("/settings"),
          api.get("/refunds/my"),
        ]);



        const d = dashRes.data.data;
        setUser({
          level: d.level || 0,
          referrals: d.referralCount || 0,
          balance: d.balance || 0,
        });

        setMyRequests(reqRes.data.data || []);
        setRefund(refundRes.data.data || null);
        setSettings(settingsRes.data.data || null);

        const pkgsWithColor = (pkgRes.data.data || []).map((pkg) => ({
          ...pkg,
          color: LEVEL_COLORS[pkg.level] || "from-slate-500 to-slate-700",
        }));
        setPackages(pkgsWithColor);
      } catch (err) {
        toast.error(err.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRequestStatus = (pkgId) => {
    const req = myRequests.find(
      (r) => r.packageId?._id === pkgId || r.packageId === pkgId
    );
    return req ? req.status : null;
  };

  const handleSubmitted = async (pkg) => {
    setPaymentModal(null);
    setSubmitted(pkg);
    try {
      const res = await api.get("/package-requests/my");
      setMyRequests(res.data.data || []);
    } catch (_) { }
  };

  const currentPkg = packages.find((p) => p.isPurchased);
  const hasPendingRequest = myRequests.some((r) => r.status === "pending") || !!refund;

  return (
    <>
      {paymentModal && (
        <PaymentModal
          pkg={paymentModal}
          onClose={() => setPaymentModal(null)}
          onSubmitted={handleSubmitted}
          settings={settings}
        />
      )}
      {submittedModal && (
        <SubmittedModal pkg={submittedModal} onClose={() => setSubmitted(null)} />
      )}

      {refundModal && (
        <RefundModal
          pkg={refundModal}
          onClose={() => setRefundModal(null)}
          onSubmitted={(r) => { setRefund(r); setRefundModal(null); }}
        />
      )}

      <div className="min-h-screen bg-white px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-3xl mx-auto flex flex-col gap-5">

          <div className="flex justify-center">
            <img src={logo} alt="DarazClick" loading="lazy" className="w-32 sm:w-36" />
          </div>

          {/* STATS */}
          <div className="flex gap-3">
            {[
              { icon: <FiAward />, label: "Current Level", value: `Level ${user.level}`, bg: "bg-gradient-to-br from-[#FF6B00] to-[#E91E8C]" },
              { icon: <FiUsers />, label: "Active Referrals", value: user.referrals, bg: "bg-gradient-to-br from-emerald-400 to-green-600" },
              { icon: <FiZap />, label: "Balance", value: `Rs ${user.balance}`, bg: "bg-gradient-to-br from-[#FF6B00] to-[#FF8C00]" },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-3xl flex flex-col items-center gap-2 py-5 px-3 shadow-sm flex-1">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl ${s.bg}`}>
                  {s.icon}
                </div>
                <span className="text-slate-900 font-extrabold text-xl">{s.value}</span>
                <span className="text-slate-400 text-xs text-center">{s.label}</span>
              </div>
            ))}
          </div>

          {/* PACKAGES */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <FiGift className="text-orange-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">Available Packages</h3>
            </div>

            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-sm border-2 border-slate-100">
                  <Skeleton height={80} borderRadius={0} />
                  <div className="mx-4 mt-3">
                    <Skeleton height={52} borderRadius={16} />
                  </div>
                  <div className="px-4 py-3 grid grid-cols-3 gap-2">
                    {Array(3).fill(0).map((_, j) => (
                      <Skeleton key={j} height={56} borderRadius={12} />
                    ))}
                  </div>
                  <div className="px-4 pb-4 mt-1">
                    <Skeleton height={46} borderRadius={16} />
                  </div>
                </div>
              ))
            ) : (
              packages.map((pkg) => {
                const reqStatus = getRequestStatus(pkg._id);
                const isActive = !!pkg.isPurchased;
                const isPending = reqStatus === "pending";
                const isRejected = reqStatus === "rejected" && !isActive;
                const isLower = !!currentPkg && !isActive && pkg.level <= currentPkg.level;
                const isBlocked = !isActive && !isPending && !isLower && hasPendingRequest;

                return (
                  <div
                    key={pkg._id}
                    className={`bg-white rounded-3xl overflow-hidden shadow-sm border-2 ${isLower ? "opacity-60" : ""} ${isActive ? "border-emerald-300" :
                      isPending ? "border-amber-300" :
                        "border-slate-100"
                      }`}
                  >
                    {/* Header */}
                    <div className={`bg-gradient-to-r ${pkg.color} px-5 py-4 flex items-center justify-between`}>
                      <div>
                        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
                          Level {pkg.level}
                        </p>
                        <h3 className="text-white font-extrabold text-xl">{pkg.name}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-extrabold text-xl">
                          Rs {pkg.price?.toLocaleString()}
                        </p>
                        {isActive && (
                          <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 mt-1">
                            <FiCheckCircle className="text-xs" /> Active
                          </span>
                        )}
                        {isPending && (
                          <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 mt-1">
                            <FiClock className="text-xs" /> Pending
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Welcome Bonus */}
                    <div className="mx-4 mt-3 flex items-center gap-3 bg-orange-50 border border-orange-200 rounded-2xl px-4 py-2.5">
                      <FiGift className="text-orange-500 text-lg flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-orange-500 text-xs font-semibold">Welcome Bonus</p>
                        <p className="text-orange-700 font-extrabold text-base">
                          +Rs {pkg.welcomeBonus?.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-orange-400 text-xs font-medium">One Time</span>
                    </div>

                    {/* Stats */}
                    <div className="px-4 py-3 grid grid-cols-3 gap-2">
                      {[
                        { label: "Daily Tasks", value: (pkg.tasks || []).length || pkg.dailyTasks || 0 },
                        // { label: "Per Task", value: `Rs ${(pkg.tasks || [])[0]?.earning || pkg.taskReward || 0}` },
                        // { label: "Daily Earning", value: `Rs ${(pkg.tasks || []).reduce((s, t) => s + Number(t.earning || 0), 0) || (pkg.dailyTasks * pkg.taskReward) || 0}` },
                      ].map((s) => (
                        <div key={s.label} className="bg-slate-50 rounded-xl px-3 py-2.5 text-center">
                          <p className="text-slate-400 text-xs">{s.label}</p>
                          <p className="text-slate-800 font-bold text-sm mt-0.5">{s.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Referrals required */}
                    {pkg.referralsRequired > 0 && (
                      <p className="px-4 pb-2 text-slate-400 text-xs flex items-center gap-1">
                        <FiUsers className="text-xs" /> {pkg.referralsRequired} referrals required to unlock
                      </p>
                    )}

                    {/* Rejected note */}
                    {isRejected && (
                      <div className="mx-4 mb-2 flex items-center gap-2 bg-red-50 border border-red-200 rounded-2xl px-3 py-2">
                        <FiAlertCircle className="text-red-400 flex-shrink-0 text-sm" />
                        <p className="text-red-500 text-xs">Previous request was rejected. You can reapply.</p>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="px-4 pb-4">
                      {isActive ? (
                        <div className="flex flex-col gap-2">
                          <div className="w-full py-3 rounded-2xl bg-emerald-50 text-emerald-600 font-bold text-sm text-center flex items-center justify-center gap-2">
                            <FiCheckCircle /> Current Package
                          </div>
                          {refund ? (
                            <div className="w-full py-3 rounded-2xl bg-amber-50 text-amber-600 font-semibold text-sm text-center flex items-center justify-center gap-2">
                              <FiClock /> Refund request pending
                            </div>
                          ) : !hasPendingRequest && (
                            <button onClick={() => setRefundModal(pkg)}
                              className="w-full py-3 rounded-2xl bg-red-50 text-red-500 font-bold text-sm hover:bg-red-100 active:scale-95 transition-all cursor-pointer">
                              Request Refund
                            </button>
                          )}
                        </div>
                      ) : isPending ? (
                        <div className="w-full py-3 rounded-2xl bg-amber-50 text-amber-600 font-semibold text-sm text-center flex items-center justify-center gap-2">
                          <FiClock /> Awaiting Admin Approval
                        </div>
                      ) : isLower ? (
                        <div className="w-full py-3 rounded-2xl bg-slate-100 text-slate-400 font-semibold text-sm text-center flex items-center justify-center gap-2">
                          <FiLock /> Not Available
                        </div>
                      ) : isBlocked ? (
                        <div className="w-full py-3 rounded-2xl bg-slate-100 text-slate-400 font-semibold text-sm text-center flex items-center justify-center gap-2">
                          <FiClock /> Another request is pending
                        </div>
                      ) : (
                        <button
                          onClick={() => setPaymentModal(pkg)}
                          className={`w-full py-3 rounded-2xl bg-gradient-to-r ${pkg.color} text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-md`}
                        >
                          {isRejected ? "Reapply — " : currentPkg ? "Upgrade — " : "Buy Package — "}Rs {pkg.price?.toLocaleString()}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Packages;