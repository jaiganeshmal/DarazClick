// src/pages/dashboard/Profile.jsx

import React, { useState, useEffect, useRef } from "react";
import {
  FiUser, FiEdit, FiCheckCircle, FiLock,
  FiEye, FiEyeOff, FiCopy, FiPackage,
  FiUsers, FiMapPin, FiMail, FiPhone, FiCamera,
} from "react-icons/fi";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const TABS = [
  { key: "info", label: "Profile", icon: <FiUser /> },
  { key: "edit", label: "Edit", icon: <FiEdit /> },
  { key: "password", label: "Password", icon: <FiLock /> },
];

const inputClass = "w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all";

// ─── Info Tab ─────────────────────────────────────────────────
const InfoTab = ({ user, onCopy }) => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Balance", value: `Rs ${user.balance}`, color: "text-[#FF6B00]", bg: "bg-purple-50" },
        { label: "Level", value: `Level ${user.level}`, color: "text-emerald-600", bg: "bg-emerald-50" },
        { label: "Members", value: user.totalMembers, color: "text-blue-600", bg: "bg-blue-50" },
      ].map((s) => (
        <div key={s.label} className={`${s.bg} rounded-2xl px-3 py-3 flex flex-col gap-1 items-center text-center`}>
          <p className="text-slate-400 text-xs font-semibold">{s.label}</p>
          <p className={`${s.color} font-extrabold text-sm sm:text-base`}>{s.value}</p>
        </div>
      ))}
    </div>

    <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
      {[
        { icon: <FiUser />, label: "Full Name", value: `${user.firstName} ${user.lastName}` },
        { icon: <FiMail />, label: "Email", value: user.email },
        { icon: <FiPhone />, label: "Phone", value: user.phone },
        { icon: <FiMapPin />, label: "City", value: user.city },
        { icon: <FiMapPin />, label: "Country", value: user.country },
      ].map((row, i) => (
        <div key={row.label} className={`flex items-center gap-4 px-5 py-4 ${i > 0 ? "border-t border-slate-50" : ""}`}>
          <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
            {row.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-400 text-xs font-semibold">{row.label}</p>
            <p className="text-slate-800 font-semibold text-sm truncate">{row.value}</p>
          </div>
        </div>
      ))}
    </div>

    <div className="bg-white rounded-3xl px-5 py-4 shadow-sm flex flex-col gap-3">
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Referral Code</p>
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-slate-50 border border-dashed border-purple-300 rounded-2xl px-4 py-3 font-extrabold text-[#FF6B00] text-base tracking-widest">
          {user.referralCode}
        </div>
        <button onClick={onCopy}
          className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white hover:opacity-90 active:scale-95 transition-all cursor-pointer flex-shrink-0">
          <FiCopy className="text-lg" />
        </button>
      </div>
      <p className="text-slate-400 text-xs">Share to earn referral bonuses</p>
    </div>

    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-400 rounded-3xl px-5 py-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center">
          <FiPackage className="text-white text-sm" />
        </div>
        <h3 className="text-emerald-700 font-bold text-base">Active Plan</h3>
        <span className="ml-auto bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full">Active</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          ["Plan", user.plan],
          ["Price", `Rs ${user.planPrice}`],
          ["Level", `Level ${user.level}`],
          ["Referrals", user.totalMembers],
        ].map(([label, val]) => (
          <div key={label} className="bg-white rounded-2xl px-4 py-3">
            <p className="text-slate-400 text-xs font-semibold">{label}</p>
            <p className="text-slate-800 font-bold text-sm mt-0.5">{val}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Edit Tab ─────────────────────────────────────────────────
const EditTab = ({ user, onUpdate }) => {
  const [form, setForm] = useState({
    firstName: user.firstName, lastName: user.lastName,
    email: user.email, phone: user.phone, city: user.city,
  });
  // ✅ Image state
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(user.profileImage || null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const imageRef = useRef();

  const handle = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setSaved(false); setError(""); };

  // ✅ Image pick
  const handleImagePick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      // ✅ FormData — image bhi bhejo
      const formData = new FormData();
      formData.append("firstName", form.firstName);
      formData.append("lastName", form.lastName);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("city", form.city);
      if (imageFile) {
        formData.append("profileImage", imageFile);
      }
      await onUpdate(formData);
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">

      {/* ✅ Profile Image Upload */}
      <div className="flex flex-col gap-1.5">
        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Profile Photo</label>
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0">
            {imagePreview ? (
              <img src={imagePreview} alt="Profile" loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FiUser className="text-slate-400 text-3xl" />
              </div>
            )}
            <button
              type="button"
              onClick={() => imageRef.current.click()}
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <FiCamera className="text-white text-xl" />
            </button>
          </div>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => imageRef.current.click()}
              className="px-4 py-2 rounded-xl bg-orange-50 text-orange-500 font-semibold text-sm hover:bg-orange-100 transition-all cursor-pointer"
            >
              Choose Photo
            </button>
            <p className="text-slate-400 text-xs">JPG, PNG — max 5MB</p>
          </div>
          <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={handleImagePick} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">First Name</label>
          <input name="firstName" value={form.firstName} onChange={handle} className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Last Name</label>
          <input name="lastName" value={form.lastName} onChange={handle} className={inputClass} />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Email</label>
        <input type="email" name="email" value={form.email} onChange={handle} className={inputClass} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Phone</label>
        <input type="tel" name="phone" value={form.phone} onChange={handle} className={inputClass} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">City</label>
        <input type="text" name="city" value={form.city} onChange={handle} placeholder="Enter your city" className={inputClass} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
          <p className="text-red-500 text-sm font-semibold">{error}</p>
        </div>
      )}
      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-2">
          <FiCheckCircle className="text-emerald-500 flex-shrink-0" />
          <p className="text-emerald-600 text-sm font-semibold">Profile updated successfully!</p>
        </div>
      )}

      <button onClick={handleSubmit} disabled={loading}
        className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-base shadow-lg shadow-orange-200 hover:opacity-90 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer disabled:opacity-50">
        <FiCheckCircle className="text-xl" /> {loading ? "Loading..." : "Save Changes"}
      </button>
    </div>
  );
};

// ─── Password Tab ─────────────────────────────────────────────
const PasswordTab = () => {
  const [form, setForm] = useState({ current: "", newPw: "", confirm: "" });
  const [show, setShow] = useState({ current: false, newPw: false, confirm: false });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); setSuccess(false); };
  const toggle = (field) => setShow({ ...show, [field]: !show[field] });

  const handleSubmit = async () => {
    if (!form.current) return setError("Enter your current password.");
    if (form.newPw.length < 6) return setError("New password must be at least 6 characters.");
    if (form.newPw !== form.confirm) return setError("Passwords do not match.");

    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      await api.put("/user/change-password", {
        currentPassword: form.current,
        newPassword: form.newPw,
      });
      setSuccess(true);
      setForm({ current: "", newPw: "", confirm: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "current", label: "Current Password", placeholder: "Enter current password" },
    { key: "newPw", label: "New Password", placeholder: "Enter new password" },
    { key: "confirm", label: "Confirm Password", placeholder: "Confirm new password" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {fields.map(({ key, label, placeholder }) => (
        <div key={key} className="flex flex-col gap-1.5">
          <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">{label}</label>
          <div className="relative">
            <input
              type={show[key] ? "text" : "password"}
              name={key}
              value={form[key]}
              onChange={handle}
              placeholder={placeholder}
              className={inputClass + " pr-12"}
            />
            <button onClick={() => toggle(key)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
              {show[key] ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>
      ))}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
          <p className="text-red-500 text-sm font-semibold">{error}</p>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-2">
          <FiCheckCircle className="text-emerald-500 flex-shrink-0" />
          <p className="text-emerald-600 text-sm font-semibold">Password changed successfully!</p>
        </div>
      )}

      <button onClick={handleSubmit} disabled={loading}
        className="flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-slate-700 to-slate-900 text-white font-bold text-base hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-50">
        <FiLock className="text-xl" /> {loading ? "Loading..." : "Update Password"}
      </button>
    </div>
  );
};

// ─── Main Profile ─────────────────────────────────────────────
const Profile = () => {
  const [activeTab, setTab] = useState("info");
  const [copied, setCopied] = useState(false);
  const [profile, setProfile] = useState(null);
  const [dashStats, setDashStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setUser } = useAuth();

  const fetchProfileData = async () => {
    try {
      const profRes = await api.get("/user/profile");
      const dashRes = await api.get("/user/dashboard");
      setProfile(profRes.data.data);
      setDashStats(dashRes.data.data);
    } catch (err) {
      console.error("Profile load error:", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchProfileData(); }, []);

  // ✅ FormData accept karo — image ke liye
  const handleUpdate = async (formData) => {
    const res = await api.put("/user/profile", formData);
    console.log("UPDATE RESPONSE:", res.data);
    setProfile(res.data.data);
    setUser(res.data.data);


  };

  const handleCopy = () => {
    if (!profile) return;
    navigator.clipboard.writeText(profile.referralCode || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">

          {/* Hero skeleton */}
          <Skeleton height={130} borderRadius={24} />

          {/* Tabs skeleton */}
          <div className="bg-white rounded-3xl overflow-hidden">
            <div className="flex border-b border-slate-100 p-1 gap-1">
              <Skeleton height={48} borderRadius={12} containerClassName="flex-1" />
              <Skeleton height={48} borderRadius={12} containerClassName="flex-1" />
              <Skeleton height={48} borderRadius={12} containerClassName="flex-1" />
            </div>
            <div className="p-5 flex flex-col gap-4">
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                <Skeleton height={64} borderRadius={16} />
                <Skeleton height={64} borderRadius={16} />
                <Skeleton height={64} borderRadius={16} />
              </div>
              {/* Info rows */}
              <Skeleton height={56} borderRadius={16} />
              <Skeleton height={56} borderRadius={16} />
              <Skeleton height={56} borderRadius={16} />
              <Skeleton height={56} borderRadius={16} />
              <Skeleton height={56} borderRadius={16} />
              {/* Referral code */}
              <Skeleton height={80} borderRadius={16} />
              {/* Active plan */}
              <Skeleton height={120} borderRadius={16} />
            </div>
          </div>

        </div>
      </div>
    );
  }

  const userObj = {
    firstName: profile?.firstName || "",
    lastName: profile?.lastName || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    city: profile?.city || "",
    country: profile?.country || "Pakistan",
    level: profile?.level || 0,
    totalMembers: dashStats?.referralCount || 0,
    referralCode: profile?.referralCode || "",
    plan: dashStats?.packageName || "No Package",
    planPrice: profile?.packageId ? "Subscribed" : "0",
    balance: dashStats?.balance || 0,
    profileImage: profile?.profileImage || null, // ✅ image
  };

  // console.log(userObj);


  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">

        {/* ── HERO CARD ── */}
        <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-3xl px-6 py-7 shadow-xl shadow-orange-200 flex items-center gap-5">
          {/* ✅ Avatar — image ya icon */}
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/20 flex items-center justify-center flex-shrink-0">
            {userObj.profileImage ? (
              <img src={userObj.profileImage} alt="Profile" loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <FiUser className="text-white text-4xl" />
            )}
          </div>
          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">
              {userObj.plan} Package · Level {userObj.level}
            </p>
            <h2 className="text-white font-extrabold text-xl sm:text-2xl truncate">
              {userObj.firstName} {userObj.lastName}
            </h2>
            <p className="text-white/70 text-sm truncate mt-0.5">{userObj.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
                <FiUsers className="text-white text-xs" />
                <span className="text-white text-xs font-semibold">{userObj.totalMembers} members</span>
              </div>
              {copied && (
                <span className="text-white text-xs font-semibold bg-white/20 rounded-full px-3 py-1">
                  Copied!
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          <div className="flex border-b border-slate-100">
            {TABS.map((tab) => (
              <button key={tab.key} onClick={() => setTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all cursor-pointer border-b-2 ${activeTab === tab.key
                    ? "border-purple-500 text-[#FF6B00] bg-purple-50/50"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}>
                <span className="text-base">{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-5">
            {activeTab === "info" && <InfoTab user={userObj} onCopy={handleCopy} />}
            {activeTab === "edit" && <EditTab user={userObj} onUpdate={handleUpdate} />}
            {activeTab === "password" && <PasswordTab />}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;