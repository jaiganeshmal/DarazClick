// src/components/dashboard/SideTicker.jsx

import React, { useState, useEffect } from "react";
import { FiZap } from "react-icons/fi";

// Dummy notifications — backend se ayenge baad mein
const NOTIFICATIONS = [
  "03001234567 · Ali H. · Successfully Withdraw Rs 2,400",
  "03111234567 · Sara K. · Earned Rs 500 from Tasks Today",
  "03211234567 · Usman T. · Joined Level 2 Package",
  "03451234567 · Bilal A. · Successfully Withdraw Rs 1,000",
  "03331234567 · Fatima N. · Referral Bonus Rs 300 Added",
];

const SideTicker = () => {
  const [index, setIndex]     = useState(0);
  const [visible, setVisible] = useState(false);
  const [animIn, setAnimIn]   = useState(false);

  useEffect(() => {
    if (NOTIFICATIONS.length === 0) return;

    // Show first after 2 seconds
    const init = setTimeout(() => {
      setVisible(true);
      setAnimIn(true);
    }, 2000);

    return () => clearTimeout(init);
  }, []);

  useEffect(() => {
    if (!visible) return;

    // Show for 4 seconds, then slide out, wait 3s, show next
    const showTimer = setTimeout(() => {
      setAnimIn(false); // slide out
      setTimeout(() => {
        setVisible(false);
        setIndex((prev) => (prev + 1) % NOTIFICATIONS.length);
        setTimeout(() => {
          setVisible(true);
          setAnimIn(true);
        }, 500);
      }, 400);
    }, 4000);

    return () => clearTimeout(showTimer);
  }, [visible, index]);

  if (!visible || NOTIFICATIONS.length === 0) return null;

  return (
    <div
      className={`
        fixed bottom-6 left-4 z-40 max-w-xs
        transform transition-all duration-400 ease-in-out
        ${animIn ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0"}
      `}
    >
      <div className="bg-gray-900 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl shadow-black/30">
        {/* Pulse dot */}
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />

        {/* Icon */}
        <FiZap className="text-yellow-400 text-base flex-shrink-0" />

        {/* Text */}
        <p className="text-white text-xs font-medium leading-tight">
          {NOTIFICATIONS[index]}
        </p>
      </div>
    </div>
  );
};

export default SideTicker;