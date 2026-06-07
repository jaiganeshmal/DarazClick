// src/pages/dashboard/Support.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import {
  FiMessageCircle, FiPhone, FiMail,
  FiAlertCircle, FiHeadphones,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Support Option Card ──────────────────────────────────────
// <a> tag ki jagah <button> — Dashboard ka handleNav double trigger nahi karega
const SupportCard = ({ icon, title, subtitle, btnText, href, btnColor }) => {
  const handleClick = () => {
    if (href) window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-4 w-full px-5 py-5 rounded-2xl text-white font-semibold shadow-lg active:scale-95 transition-all duration-200 cursor-pointer text-left ${btnColor}`}
    >
      <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-bold text-base sm:text-lg">{title}</p>
        <p className="text-white/70 text-xs sm:text-sm mt-0.5">{subtitle || "—"}</p>
      </div>
      <span className="text-white/80 text-sm font-semibold bg-white/20 px-3 py-1.5 rounded-xl flex-shrink-0">
        {btnText}
      </span>
    </button>
  );
};

// ─── Main Support ─────────────────────────────────────────────
const Support = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // "fetch" naam se conflict tha — loadSettings naam diya
    const loadSettings = async () => {
      try {
        const res = await api.get("/settings");
        setSettings(res.data.data || null);
      } catch (_) {
        // settings load na ho to bhi page show karo
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const waAdminLink = settings?.whatsappAdmin
    ? `https://wa.me/${settings.whatsappAdmin.replace(/\D/g, "")}`
    : null;

  const mailLink = settings?.supportEmail
    ? `mailto:${settings.supportEmail}`
    : null;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">

        {/* LOGO */}
        <div className="flex justify-center">
          <img src={logo} alt="DarazClick" loading="lazy" className="w-32 sm:w-36" />
        </div>

        {/* HERO */}
        <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-3xl px-6 py-7 flex flex-col items-center gap-2 text-center shadow-xl shadow-orange-200">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-white text-3xl mb-1">
            <FiHeadphones />
          </div>
          <h2 className="text-white font-extrabold text-2xl sm:text-3xl">Support Center</h2>
          <p className="text-white/70 text-sm sm:text-base max-w-xs">
            Need help? We're here for you 24/7. Choose any option below to reach us.
          </p>
        </div>

        {/* SUPPORT OPTIONS */}
        {loading ? (
          <div className="flex flex-col gap-3">
            <Skeleton height={72} borderRadius={16} />
            <Skeleton height={72} borderRadius={16} />
            <Skeleton height={72} borderRadius={16} />
          </div>
        ) : (
          <div className="flex flex-col gap-3">

            {settings?.whatsappCommunity && (
              <SupportCard
                icon={<FiMessageCircle />}
                title="Join Our Community"
                subtitle="Connect with other DarazClick members"
                btnText="Join"
                href={settings.whatsappCommunity}
                btnColor="bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-200"
              />
            )}

            {settings?.whatsappAdmin && (
              <SupportCard
                icon={<FiPhone />}
                title="WhatsApp Admin"
                subtitle={settings.whatsappAdmin}
                btnText="Chat"
                href={waAdminLink}
                btnColor="bg-gradient-to-r from-slate-700 to-slate-900 shadow-slate-200"
              />
            )}

            {settings?.whatsappChannel && (
              <SupportCard
                icon={<FiMessageCircle />}
                title="WhatsApp Channel"
                subtitle="Get latest updates & announcements"
                btnText="Follow"
                href={settings.whatsappChannel}
                btnColor="bg-gradient-to-r from-teal-500 to-cyan-600 shadow-teal-200"
              />
            )}

            {settings?.supportEmail && (
              <SupportCard
                icon={<FiMail />}
                title="Email Support"
                subtitle={settings.supportEmail}
                btnText="Email"
                href={mailLink}
                btnColor="bg-gradient-to-r from-rose-500 to-purple-600 shadow-orange-200"
              />
            )}

            {/* Fallback */}
            {!settings?.whatsappCommunity && !settings?.whatsappAdmin &&
              !settings?.whatsappChannel && !settings?.supportEmail && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-5 text-center">
                  <p className="text-amber-600 text-sm font-semibold">
                    Support links not configured yet. Please check back later.
                  </p>
                </div>
              )}

          </div>
        )}

        {/* IMPORTANT NOTES */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-5">
          <div className="flex items-center gap-2 mb-3">
            <FiAlertCircle className="text-amber-500 text-lg flex-shrink-0" />
            <h3 className="text-amber-600 font-bold text-sm sm:text-base">Before Contacting Support</h3>
          </div>
          <ul className="flex flex-col gap-2">
            {[
              "Check your balance before requesting withdrawal",
              "Minimum withdrawal amount is Rs 100",
              "Withdrawal is processed within 1-2 hours",
              "Always use your registered WhatsApp number",
            ].map((note, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-600 text-xs sm:text-sm">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                {note}
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
};

export default Support;