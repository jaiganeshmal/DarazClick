// src/components/dashboard/LoginPopup.jsx

import React, { useState, useEffect } from "react";
import { FiX, FiTrendingUp } from "react-icons/fi";

const POPUPS = [
  { id: 1, title: "Withdrawal Success! 🎉", message: "user_abc123 successfully withdrew Rs 3,000 via Easypaisa · Level 2 Package", gradient: "from-[#FF6B00] to-[#FF8C00]" },
  { id: 2, title: "New Achievement! 🏆",    message: "user_xyz789 reached Level 3 Gold Package · Daily earning Rs 200/day",       gradient: "from-amber-400 via-orange-500 to-rose-500"   },
  { id: 3, title: "Top Earner Today! 💰",   message: "user_mnp456 earned Rs 850 today by completing all Bronze tasks",            gradient: "from-emerald-400 via-teal-500 to-cyan-500"   },
];

const LoginPopup = ({ popups = [] }) => {
  const [index, setIndex]       = useState(0);
  const [visible, setVisible]   = useState(false);
  const [animIn, setAnimIn]     = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed || popups.length === 0) return;
    // First popup after 3 seconds
    const t = setTimeout(() => { setVisible(true); setAnimIn(true); }, 3000);
    return () => clearTimeout(t);
  }, [dismissed, popups]);

  useEffect(() => {
    if (!visible || dismissed || popups.length === 0) return;
    // Show for 6 seconds, then auto cycle
    const t = setTimeout(() => {
      setAnimIn(false);
      setTimeout(() => {
        setIndex(prev => (prev + 1) % popups.length);
        setAnimIn(true);
      }, 400);
    }, 6000);
    return () => clearTimeout(t);
  }, [visible, index, dismissed, popups]);

  if (!visible || dismissed || popups.length === 0) return null;

  const popup = popups[index];
  const GRADIENTS = [
    "from-[#FF6B00] to-[#FF8C00]",
    "from-amber-400 via-orange-500 to-rose-500",
    "from-emerald-400 via-teal-500 to-cyan-500",
  ];
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0">
      <div
        className={`w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 ${
          animIn ? "translate-y-0 opacity-100 scale-100" : "translate-y-8 opacity-0 scale-95"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gradient header */}
        <div className={`bg-gradient-to-r ${gradient} px-6 pt-5 pb-4`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <FiTrendingUp className="text-white text-lg" />
              </div>
              <div>
                <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">DarazClick Live</p>
                <h3 className="text-white font-extrabold text-base leading-tight">{popup.title}</h3>
              </div>
            </div>
            <button onClick={() => setDismissed(true)}
              className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-all cursor-pointer flex-shrink-0 mt-0.5">
              <FiX className="text-sm" />
            </button>
          </div>
          <p className="text-white/85 text-sm mt-3 leading-relaxed">{popup.message}</p>

          {/* Dots */}
          <div className="flex items-center gap-1.5 mt-4">
            {popups.map((_, i) => (
              <div key={i} className={`h-1 rounded-full transition-all duration-300 ${
                i === index ? "w-6 bg-white" : "w-1.5 bg-white/40"
              }`} />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white px-6 py-4">
          <button onClick={() => setDismissed(true)}
            className={`w-full py-3 rounded-2xl bg-gradient-to-r ${gradient} text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer`}>
            Got it! 👍
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPopup;