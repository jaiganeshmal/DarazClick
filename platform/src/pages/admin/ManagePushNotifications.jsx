import React, { useState, useEffect } from "react";
import {
    FiBell, FiPlus, FiEdit2, FiTrash2, FiX,
    FiCheckCircle, FiToggleLeft, FiToggleRight,
    FiSend, FiAlertTriangle,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const TRIGGER_TYPES = [
    { value: "payment_incomplete", label: "Payment Not Verified", icon: "⚠️" },
    { value: "account_inactive", label: "Account Awaiting Activation", icon: "🔔" },
    { value: "no_package", label: "No Package Purchased", icon: "📦" },
    { value: "daily_tasks", label: "New Daily Tasks Available", icon: "✅" },
    { value: "package_reminder", label: "Package Purchase Reminder", icon: "🚀" },
    { value: "custom", label: "Custom Trigger", icon: "📢" },
];

const TYPE_COLORS = {
    payment_incomplete: "bg-amber-50 border-amber-300 text-amber-700",
    account_inactive: "bg-blue-50 border-blue-300 text-blue-700",
    no_package: "bg-purple-50 border-purple-300 text-purple-700",
    daily_tasks: "bg-emerald-50 border-emerald-300 text-emerald-700",
    package_reminder: "bg-rose-50 border-rose-300 text-rose-700",
    custom: "bg-slate-50 border-slate-300 text-slate-700",
};

const BORDER_COLORS = {
    payment_incomplete: "border-amber-400",
    account_inactive: "border-blue-400",
    no_package: "border-purple-400",
    daily_tasks: "border-emerald-400",
    package_reminder: "border-rose-400",
    custom: "border-slate-400",
};

const EMPTY_FORM = { type: "payment_incomplete", icon: "⚠️", title: "", message: "", active: true, sendDaily: true };

// ─── Modal ────────────────────────────────────────────────────
const NotifModal = ({ notif, onClose, onSave, saving }) => {
    const [form, setForm] = useState(notif || EMPTY_FORM);
    const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleTypeChange = (e) => {
        const found = TRIGGER_TYPES.find(t => t.value === e.target.value);
        setForm({ ...form, type: e.target.value, icon: found?.icon || "📢" });
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
                    <h3 className="text-white font-bold text-lg">{notif?._id ? "Edit Notification" : "Add Notification"}</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4 max-h-[65vh] overflow-y-auto">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Trigger — When to Send</label>
                        <select name="type" value={form.type} onChange={handleTypeChange}
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 cursor-pointer transition-all">
                            {TRIGGER_TYPES.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Notification Title</label>
                        <input name="title" value={form.title} onChange={handle} placeholder="e.g. Your account verification is still incomplete."
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Full Message</label>
                        <textarea name="message" value={form.message} onChange={handle} rows={5}
                            placeholder="Write the full notification message here..."
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all resize-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Status</label>
                            <select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Send Daily</label>
                            <select value={form.sendDaily} onChange={(e) => setForm({ ...form, sendDaily: e.target.value === "true" })}
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                                <option value="true">Yes — Daily</option>
                                <option value="false">No — One Time</option>
                            </select>
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Preview</label>
                        <div className={`border rounded-2xl px-4 py-4 flex flex-col gap-2 ${TYPE_COLORS[form.type] || TYPE_COLORS.custom}`}>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{form.icon}</span>
                                <p className="font-bold text-sm">{form.title || "Notification title..."}</p>
                            </div>
                            <p className="text-xs opacity-80 leading-relaxed whitespace-pre-line">
                                {form.message || "Notification message will appear here..."}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="px-6 pb-6 flex gap-3">
                    <button onClick={() => onSave(form)} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiCheckCircle /> {saving ? "Saving..." : "Save Notification"}
                    </button>
                    <button onClick={onClose}
                        className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main ─────────────────────────────────────────────────────
const ManagePushNotifications = () => {
    const [notifs, setNotifs] = useState([]);
    const [modal, setModal] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [sending, setSending] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // fetchNotifs
    const fetchNotifs = async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/push-notifications");
            setNotifs(res.data.data || []);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchNotifs(); }, []);

    // handleSave
    const handleSave = async (form) => {
        setSaving(true);
        try {
            if (modal?._id) {
                const res = await api.put(`/admin/push-notifications/${modal._id}`, form);
                setNotifs(prev => prev.map(n => n._id === modal._id ? res.data.data : n));
                toast.success("Notification updated successfully!");
            } else {
                const res = await api.post("/admin/push-notifications", form);
                setNotifs(prev => [res.data.data, ...prev]);
                toast.success("Notification added successfully!");
            }
            setModal(null);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    // toggleActive
    const toggleActive = async (id, current) => {
        try {
            await api.put(`/admin/push-notifications/${id}`, { active: !current });
            setNotifs(prev => prev.map(n => n._id === id ? { ...n, active: !current } : n));
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    // handleDelete
    const handleDelete = async (id) => {
        try {
            await api.delete(`/admin/push-notifications/${id}`);
            setNotifs(prev => prev.filter(n => n._id !== id));
            setDeleteId(null);
            toast.success("Notification deleted successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    // handleSendNow — toast.success add karo
    const handleSendNow = (id) => {
        setSending(id);
        toast.success("Notification sent!");
        setTimeout(() => setSending(null), 2000);
    };

    return (
        <>
            {modal && (
                <NotifModal
                    notif={modal === "add" ? null : modal}
                    onClose={() => setModal(null)}
                    onSave={handleSave}
                    saving={saving}
                />
            )}

            {deleteId && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
                        <h3 className="text-slate-800 font-bold text-lg text-center">Delete Notification?</h3>
                        <p className="text-slate-400 text-sm text-center">This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => handleDelete(deleteId)}
                                className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-bold hover:opacity-90 cursor-pointer">Delete</button>
                            <button onClick={() => setDeleteId(null)}
                                className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 cursor-pointer">Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-5">

                {/* STATS */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: "Total", value: notifs.length, bg: "bg-slate-50", color: "text-slate-700" },
                        { label: "Active", value: notifs.filter(n => n.active).length, bg: "bg-emerald-50", color: "text-emerald-600" },
                        { label: "Daily", value: notifs.filter(n => n.sendDaily).length, bg: "bg-orange-50", color: "text-orange-600" },
                        { label: "Inactive", value: notifs.filter(n => !n.active).length, bg: "bg-red-50", color: "text-red-500" },
                    ].map((s) => (
                        <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
                            <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FiBell className="text-orange-500 text-lg" />
                        <h3 className="text-slate-800 font-bold text-base">Push Notifications</h3>
                    </div>
                    <button onClick={() => setModal("add")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiPlus /> Add Notification
                    </button>
                </div>

                {/* Info */}
                <div className="bg-orange-50 border border-orange-200 rounded-2xl px-5 py-3 flex items-start gap-3">
                    <FiAlertTriangle className="text-orange-500 text-lg flex-shrink-0 mt-0.5" />
                    <p className="text-orange-700 text-sm">
                        These notifications are sent to users automatically based on their account status.
                        <strong> Daily notifications</strong> are sent every 24 hours until the condition is resolved.
                    </p>
                </div>

                {/* Cards */}
                {loading ? (
                    <div className="flex flex-col gap-4">
                        {Array(4).fill(0).map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                <div className="border-l-4 border-slate-200 px-5 py-4">
                                    <div className="flex items-start gap-3">
                                        <Skeleton width={32} height={32} borderRadius={8} />
                                        <div className="flex-1 flex flex-col gap-2">
                                            <Skeleton width={220} height={13} borderRadius={6} />
                                            <Skeleton width={300} height={10} borderRadius={6} />
                                            <Skeleton width={260} height={10} borderRadius={6} />
                                        </div>
                                    </div>
                                </div>
                                <div className="px-5 py-3 bg-slate-50/50 flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <Skeleton width={100} height={26} borderRadius={20} />
                                        <Skeleton width={60} height={26} borderRadius={20} />
                                        <Skeleton width={70} height={26} borderRadius={20} />
                                    </div>
                                    <div className="flex gap-2">
                                        <Skeleton width={32} height={32} borderRadius={12} />
                                        <Skeleton width={80} height={32} borderRadius={12} />
                                        <Skeleton width={32} height={32} borderRadius={12} />
                                        <Skeleton width={32} height={32} borderRadius={12} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {notifs.map((notif) => (
                            <div key={notif._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                <div className={`border-l-4 ${BORDER_COLORS[notif.type] || "border-slate-400"} px-5 py-4`}>
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl flex-shrink-0">{notif.icon}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-slate-800 font-bold text-sm">{notif.title}</p>
                                            <p className="text-slate-500 text-xs mt-1 line-clamp-2 leading-relaxed">{notif.message}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-5 py-3 bg-slate-50/50 flex items-center justify-between gap-3 flex-wrap">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${TYPE_COLORS[notif.type] || TYPE_COLORS.custom}`}>
                                            {TRIGGER_TYPES.find(t => t.value === notif.type)?.label || notif.type}
                                        </span>
                                        {notif.sendDaily && (
                                            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-600">Daily</span>
                                        )}
                                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${notif.active ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"}`}>
                                            {notif.active ? "Active" : "Inactive"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button onClick={() => toggleActive(notif._id, notif.active)}
                                            className={`text-2xl cursor-pointer transition-colors ${notif.active ? "text-emerald-500" : "text-slate-300"}`}>
                                            {notif.active ? <FiToggleRight /> : <FiToggleLeft />}
                                        </button>
                                        <button onClick={() => handleSendNow(notif._id)}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${sending === notif._id ? "bg-emerald-100 text-emerald-600" : "bg-orange-50 text-orange-500 hover:bg-orange-100"
                                                }`}>
                                            {sending === notif._id ? <><FiCheckCircle /> Sent!</> : <><FiSend /> Send Now</>}
                                        </button>
                                        <button onClick={() => setModal(notif)}
                                            className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 transition-all cursor-pointer">
                                            <FiEdit2 className="text-base" />
                                        </button>
                                        <button onClick={() => setDeleteId(notif._id)}
                                            className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer">
                                            <FiTrash2 className="text-base" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default ManagePushNotifications;