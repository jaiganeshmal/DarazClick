// src/components/dashboard/NotificationBell.jsx

import React, { useState, useEffect, useRef } from "react";
import { FiBell, FiX } from "react-icons/fi";
import api from "../../services/api";

const TYPE_STYLES = {
    payment_incomplete: { borderLeft: "4px solid #fbbf24", background: "#fffbeb", iconBg: "#fef3c7" },
    account_inactive: { borderLeft: "4px solid #60a5fa", background: "#eff6ff", iconBg: "#dbeafe" },
    daily_tasks: { borderLeft: "4px solid #34d399", background: "#ecfdf5", iconBg: "#d1fae5" },
    no_package: { borderLeft: "4px solid #a78bfa", background: "#f5f3ff", iconBg: "#ede9fe" },
};

// ✅ Backend icon string se React icon map
const ICON_MAP = {
    "exclamation-triangle": "⚠️",
    "bell": "🔔",
    "package": "📦",
    "check-square": "✅",
    "zap": "🚀",
};

// Type fallback agar icon string match na ho
const TYPE_ICONS = {
  payment_incomplete: "⚠️",
  account_inactive:   "🔔",
  daily_tasks:        "✅",
  no_package:         "📦",
  push:               "🔔",
};

const getIcon = (iconStr, type) =>
    ICON_MAP[iconStr] || TYPE_ICONS[type] || "🔔";

// ─── Detail Modal ─────────────────────────────────────────────
const NotifDetail = ({ notif, onClose }) => {
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = prev; };
    }, []);

    if (!notif) return null;
    const s = TYPE_STYLES[notif.type] || TYPE_STYLES.no_package;

    return (
        <div
            onClick={onClose}
            style={{
                position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                width: "100vw", height: "100vh",
                background: "rgba(0,0,0,0.6)", zIndex: 99999,
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: "20px", boxSizing: "border-box",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: "#ffffff", borderRadius: 24, width: "100%", maxWidth: 440,
                    maxHeight: "90vh", display: "flex", flexDirection: "column",
                    boxShadow: "0 32px 80px rgba(0,0,0,0.3)",
                    overflow: "visible", position: "relative",
                }}
            >
                {/* Header */}
                <div style={{
                    padding: "20px 20px 16px", borderBottom: "1px solid #f1f5f9",
                    display: "flex", alignItems: "flex-start", gap: 12,
                    flexShrink: 0, borderRadius: "24px 24px 0 0", background: "#ffffff",
                }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: 12,
                        background: (TYPE_STYLES[notif.type] || TYPE_STYLES.no_package).iconBg,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>
                        {getIcon(notif.icon, notif.type)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ color: "#1e293b", fontWeight: 700, fontSize: 15, lineHeight: 1.4, margin: 0 }}>
                            {notif.title}
                        </p>
                        <p style={{ color: "#94a3b8", fontSize: 12, margin: "4px 0 0" }}>{notif.time}</p>
                    </div>
                    <button onClick={onClose} style={{
                        width: 34, height: 34, borderRadius: "50%", background: "#f1f5f9",
                        border: "none", display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", flexShrink: 0,
                    }}>
                        <FiX size={15} color="#64748b" />
                    </button>
                </div>

                {/* Message */}
                <div style={{ flex: 1, overflowY: "auto", padding: "16px", minHeight: 0 }}>
                    <div style={{ borderRadius: 14, padding: 16, background: s.background, borderLeft: s.borderLeft }}>
                        <p style={{ color: "#334155", fontSize: 14, lineHeight: 1.75, margin: 0, whiteSpace: "pre-line" }}>
                            {notif.message}
                        </p>
                    </div>
                </div>

                {/* Buttons */}
                <div style={{
                    padding: "12px 16px 20px", display: "flex", gap: 10, flexShrink: 0,
                    borderRadius: "0 0 24px 24px", background: "#ffffff", borderTop: "1px solid #f8fafc",
                }}>
                    <a href={notif.actionPath} style={{
                        flex: 1, padding: "14px 0", borderRadius: 14, textAlign: "center",
                        background: "linear-gradient(135deg, #FF6B00, #E91E8C, #7B2FF7)",
                        color: "#fff", fontWeight: 700, fontSize: 14, textDecoration: "none", display: "block",
                    }}>
                        {notif.actionLabel} →
                    </a>
                    <button onClick={onClose} style={{
                        flex: 1, padding: "14px 0", borderRadius: 14, background: "#f1f5f9",
                        color: "#64748b", fontWeight: 600, fontSize: 14, border: "none", cursor: "pointer",
                    }}>
                        Later
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main NotificationBell ────────────────────────────────────
const NotificationBell = () => {
    const [open, setOpen] = useState(false);
    const [notifs, setNotifs] = useState([]);
    const [selected, setSelected] = useState(null);
    const ref = useRef(null);

    const unread = notifs.filter((n) => !n.read).length;

    // Fetch notifications on mount
    useEffect(() => {
        const fetchNotifs = async () => {
            try {
                const res = await api.get("/notifications/my");
                const raw = res.data.data;
                const data = Array.isArray(raw) ? raw : [];
                const mapped = data.map((n) => ({
                    ...n,
                    id: n._id,
                    read: n.read || false,
                    time: new Date(n.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
                    actionLabel: n.trigger === "no_package" ? "Buy Package" : n.trigger === "daily_tasks" ? "View Tasks" : "Verify Now",
                    actionPath: n.trigger === "no_package" ? "/dashboard/rewards" : n.trigger === "daily_tasks" ? "/dashboard/tasks" : "/dashboard/withdraw",
                }));
                setNotifs(mapped);
            } catch (err) {
                console.error(err);
            }
        };
        fetchNotifs();
    }, []);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const markAllRead = () =>
        setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));

    const handleClick = async (notif) => {
        setNotifs((prev) =>
            prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
        try {
            await api.patch(`/notifications/${notif.id}/read`);
        } catch (err) {
            console.error(err);
        }
        setSelected(notif);
        setOpen(false);
    };

    return (
        <>
            {selected && (
                <NotifDetail notif={selected} onClose={() => setSelected(null)} />
            )}

            <div ref={ref} style={{ position: "relative" }}>
                {/* Bell Button */}
                <button
                    onClick={() => setOpen(!open)}
                    className="relative w-11 h-11 rounded-xl flex items-center justify-center hover:bg-orange-50 transition-all duration-200 cursor-pointer"
                >
                    <FiBell className="text-2xl text-slate-700" />
                    {unread > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#E91E8C] flex items-center justify-center text-white text-[10px] font-extrabold">
                            {unread}
                        </span>
                    )}
                </button>

                {/* Dropdown */}
                {open && (
                    <div style={{
                        position: "fixed", top: 72, left: 12,
                        width: "min(380px, calc(100vw - 24px))",
                        background: "#fff", borderRadius: 20,
                        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                        border: "1px solid #f1f5f9", zIndex: 9998, overflow: "hidden",
                    }}>
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <FiBell className="text-orange-500 text-lg" />
                                <h3 className="text-slate-800 font-bold text-base">Notifications</h3>
                                {unread > 0 && (
                                    <span className="bg-gradient-to-r from-[#FF6B00] to-[#E91E8C] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                        {unread} new
                                    </span>
                                )}
                            </div>
                            {unread > 0 && (
                                <button onClick={markAllRead} className="text-orange-500 text-xs font-semibold hover:underline cursor-pointer">
                                    Mark all read
                                </button>
                            )}
                        </div>

                        {/* List */}
                        <div style={{ maxHeight: 320, overflowY: "auto" }}>
                            {notifs.length === 0 ? (
                                <p className="text-slate-400 text-xs text-center py-8">No notifications</p>
                            ) : notifs.map((notif) => {
                                const s = TYPE_STYLES[notif.type] || TYPE_STYLES.no_package;
                                return (
                                    <button
                                        key={notif.id}
                                        onClick={() => handleClick(notif)}
                                        className={`w-full text-left flex items-start gap-3 px-5 py-4 border-b border-slate-50 hover:bg-slate-50 transition-all cursor-pointer ${notif.read ? "opacity-60" : ""
                                            }`}
                                    >
                                        {/* ✅ Custom icon based on type */}
                                        <div style={{
                                            width: 40, height: 40, borderRadius: 12, background: s.iconBg,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                            fontSize: 20, flexShrink: 0,  // ✅ fontSize add karo
                                        }}>
                                            {getIcon(notif.icon, notif.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className={`text-sm font-semibold leading-tight ${notif.read ? "text-slate-500" : "text-slate-800"}`}>
                                                    {notif.title}
                                                </p>
                                                {!notif.read && (
                                                    <span className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0 mt-1" />
                                                )}
                                            </div>
                                            <p className="text-slate-400 text-xs mt-1 line-clamp-2 leading-relaxed">
                                                {notif.message}
                                            </p>
                                            <p className="text-slate-300 text-xs mt-1">{notif.time}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-center">
                            <p className="text-slate-400 text-xs">Tap any notification to view details</p>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default NotificationBell;