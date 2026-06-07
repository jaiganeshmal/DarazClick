// src/pages/admin/AdminProfile.jsx

import React, { useState } from "react";
import { FiUser, FiLock, FiSave, FiEye, FiEyeOff, FiShield, FiMail, FiAlertTriangle } from "react-icons/fi";
import { useAdminAuth } from "../../context/AdminAuthContext";
import api from "../../services/api";

const AdminProfile = () => {
  const { adminUser, setAdminUser, adminLogout } = useAdminAuth();

  // ── Name Form ─────────────────────────────────────────────
  const [nameForm, setNameForm] = useState({
    firstName: adminUser?.firstName || adminUser?.name?.split(" ")[0] || "",
    lastName:  adminUser?.lastName  || adminUser?.name?.split(" ")[1] || "",
  });

  // ── Email Form ────────────────────────────────────────────
  const [emailForm, setEmailForm] = useState({
    newEmail:        "",
    confirmPassword: "",
  });

  // ── Password Form ─────────────────────────────────────────
  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword:     "",
    confirmPassword: "",
  });

  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showCurrent,     setShowCurrent]     = useState(false);
  const [showNew,         setShowNew]         = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);

  const [nameLoading,  setNameLoading]  = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [passLoading,  setPassLoading]  = useState(false);

  const [nameMsg,  setNameMsg]  = useState({ type: "", text: "" });
  const [emailMsg, setEmailMsg] = useState({ type: "", text: "" });
  const [passMsg,  setPassMsg]  = useState({ type: "", text: "" });

  // ── Update Name ───────────────────────────────────────────
  const handleNameSave = async () => {
    if (!nameForm.firstName.trim() || !nameForm.lastName.trim()) {
      return setNameMsg({ type: "error", text: "Please fill all fields." });
    }
    setNameLoading(true);
    setNameMsg({ type: "", text: "" });
    try {
      const res = await api.put(`/admin/users/${adminUser._id}`, {
        firstName: nameForm.firstName.trim(),
        lastName:  nameForm.lastName.trim(),
      });
      const updated = { ...adminUser, ...res.data.data };
      if (setAdminUser) setAdminUser(updated);
      setNameMsg({ type: "success", text: "Name updated successfully!" });
    } catch (err) {
      setNameMsg({ type: "error", text: err.response?.data?.message || "Something went wrong." });
    } finally {
      setNameLoading(false);
    }
  };

  // ── Update Email ──────────────────────────────────────────
  const handleEmailSave = async () => {
    if (!emailForm.newEmail.trim() || !emailForm.confirmPassword.trim()) {
      return setEmailMsg({ type: "error", text: "Please fill all fields." });
    }
    if (!/\S+@\S+\.\S+/.test(emailForm.newEmail)) {
      return setEmailMsg({ type: "error", text: "Please enter a valid email address." });
    }
    setEmailLoading(true);
    setEmailMsg({ type: "", text: "" });
    try {
      await api.put(`/admin/users/${adminUser._id}`, {
        email:           emailForm.newEmail.trim().toLowerCase(),
        currentPassword: emailForm.confirmPassword,
      });
      setEmailMsg({ type: "success", text: "Email updated! Please login again with new email." });
      // Logout after 2 seconds
      setTimeout(() => {
        adminLogout();
      }, 2000);
    } catch (err) {
      setEmailMsg({ type: "error", text: err.response?.data?.message || "Something went wrong." });
    } finally {
      setEmailLoading(false);
    }
  };

  // ── Update Password ───────────────────────────────────────
  const handlePassSave = async () => {
    if (!passForm.currentPassword || !passForm.newPassword || !passForm.confirmPassword) {
      return setPassMsg({ type: "error", text: "Please fill all fields." });
    }
    if (passForm.newPassword.length < 6) {
      return setPassMsg({ type: "error", text: "New password must be at least 6 characters." });
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      return setPassMsg({ type: "error", text: "Passwords do not match." });
    }
    setPassLoading(true);
    setPassMsg({ type: "", text: "" });
    try {
      await api.put(`/admin/users/${adminUser._id}`, {
        currentPassword: passForm.currentPassword,
        password:        passForm.newPassword,
      });
      setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPassMsg({ type: "success", text: "Password updated successfully!" });
    } catch (err) {
      setPassMsg({ type: "error", text: err.response?.data?.message || "Something went wrong." });
    } finally {
      setPassLoading(false);
    }
  };

  const MsgBox = ({ msg }) => !msg.text ? null : (
    <div className={`px-4 py-3 rounded-2xl text-sm font-semibold ${
      msg.type === "success"
        ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
        : "bg-red-50 text-red-500 border border-red-200"
    }`}>
      {msg.text}
    </div>
  );

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">

      {/* HEADER */}
      <div className="bg-white rounded-2xl shadow-sm px-6 py-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white shadow-md flex-shrink-0">
          <FiUser className="text-2xl" />
        </div>
        <div>
          <p className="text-slate-800 font-bold text-lg">
            {adminUser?.firstName || adminUser?.name || "Admin"}
            {adminUser?.lastName ? ` ${adminUser.lastName}` : ""}
          </p>
          <p className="text-slate-400 text-sm">{adminUser?.email}</p>
          <div className="flex items-center gap-1 mt-1">
            <FiShield className="text-orange-500 text-xs" />
            <span className="text-orange-500 text-xs font-semibold">Super Admin</span>
          </div>
        </div>
      </div>

      {/* UPDATE NAME */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <FiUser className="text-rose-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Update Name</h3>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">First Name</label>
              <input
                value={nameForm.firstName}
                onChange={(e) => setNameForm({ ...nameForm, firstName: e.target.value })}
                placeholder="First name"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Last Name</label>
              <input
                value={nameForm.lastName}
                onChange={(e) => setNameForm({ ...nameForm, lastName: e.target.value })}
                placeholder="Last name"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
              />
            </div>
          </div>
          <MsgBox msg={nameMsg} />
          <button onClick={handleNameSave} disabled={nameLoading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60 w-fit">
            <FiSave /> {nameLoading ? "Saving..." : "Save Name"}
          </button>
        </div>
      </div>

      {/* UPDATE EMAIL */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <FiMail className="text-rose-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Update Email</h3>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2">
            <FiAlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-amber-700 text-xs">
              After updating email, you will be <strong>automatically logged out</strong> and must login with the new email.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">New Email Address</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <FiMail className="text-slate-400 flex-shrink-0" />
              <input
                type="email"
                value={emailForm.newEmail}
                onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                placeholder="Enter new email address"
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Confirm with Password</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <FiLock className="text-slate-400 flex-shrink-0" />
              <input
                type={showConfirmPass ? "text" : "password"}
                value={emailForm.confirmPassword}
                onChange={(e) => setEmailForm({ ...emailForm, confirmPassword: e.target.value })}
                placeholder="Enter current password to confirm"
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
              />
              <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="text-slate-400 cursor-pointer">
                {showConfirmPass ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <MsgBox msg={emailMsg} />

          <button onClick={handleEmailSave} disabled={emailLoading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60 w-fit">
            <FiSave /> {emailLoading ? "Updating..." : "Update Email"}
          </button>
        </div>
      </div>

      {/* UPDATE PASSWORD */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <FiLock className="text-rose-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Change Password</h3>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Current Password</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <FiLock className="text-slate-400 flex-shrink-0" />
              <input
                type={showCurrent ? "text" : "password"}
                value={passForm.currentPassword}
                onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="text-slate-400 cursor-pointer">
                {showCurrent ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">New Password</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <FiLock className="text-slate-400 flex-shrink-0" />
              <input
                type={showNew ? "text" : "password"}
                value={passForm.newPassword}
                onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                placeholder="Enter new password"
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="text-slate-400 cursor-pointer">
                {showNew ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Confirm Password</label>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <FiLock className="text-slate-400 flex-shrink-0" />
              <input
                type={showConfirm ? "text" : "password"}
                value={passForm.confirmPassword}
                onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                placeholder="Confirm new password"
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="text-slate-400 cursor-pointer">
                {showConfirm ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <MsgBox msg={passMsg} />

          <button onClick={handlePassSave} disabled={passLoading}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60 w-fit">
            <FiSave /> {passLoading ? "Saving..." : "Update Password"}
          </button>
        </div>
      </div>

    </div>
  );
};

export default AdminProfile;