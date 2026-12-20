import React, { useState, useEffect } from "react";
import {
    FiZap, FiPlus, FiEdit2, FiTrash2, FiX,
    FiCheckCircle, FiToggleLeft, FiToggleRight,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const EMPTY_FORM = { text: "", active: true };

// ─── Modal ────────────────────────────────────────────────────
const NotifModal = ({ notif, onClose, onSave, saving }) => {
    const [form, setForm] = useState(notif || EMPTY_FORM);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
                    <h3 className="text-white font-bold text-lg">{notif?._id ? "Edit Notification" : "Add Notification"}</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Notification Text</label>
                        <textarea value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} rows={3}
                            placeholder="e.g. 03001234567 · Ali H. · Successfully Withdraw Rs 2,400"
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all resize-none" />
                        <p className="text-slate-400 text-xs">
                            Tip: Use format — <span className="font-semibold text-purple-500">Phone · Name · Action</span>
                        </p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Status</label>
                        <select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>

                    {/* Preview */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Preview</label>
                        <div className="bg-gray-900 rounded-2xl px-4 py-3 flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                            <p className="text-white text-sm font-medium">{form.text || "Notification text preview..."}</p>
                        </div>
                    </div>
                </div>

                <div className="px-6 pb-6 flex gap-3">
                    <button onClick={() => onSave(form)} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiCheckCircle /> {saving ? "Saving..." : "Save"}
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

// ─── Main ManageNotifications ─────────────────────────────────
const ManageNotifications = () => {
    const [notifs, setNotifs] = useState([]);
    const [modal, setModal] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // fetchNotifs
    const fetchNotifs = async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/notifications");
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
                const res = await api.put(`/admin/notifications/${modal._id}`, form);
                setNotifs(prev => prev.map(n => n._id === modal._id ? res.data.data : n));
                toast.success("Notification updated successfully!");
            } else {
                const res = await api.post("/admin/notifications", form);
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
            await api.put(`/admin/notifications/${id}`, { active: !current });
            setNotifs(prev => prev.map(n => n._id === id ? { ...n, active: !current } : n));
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    // handleDelete
    const handleDelete = async (id) => {
        try {
            await api.delete(`/admin/notifications/${id}`);
            setNotifs(prev => prev.filter(n => n._id !== id));
            setDeleteId(null);
            toast.success("Notification deleted successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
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
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: "Total", value: notifs.length, bg: "bg-slate-50", color: "text-slate-700" },
                        { label: "Active", value: notifs.filter(n => n.active).length, bg: "bg-emerald-50", color: "text-emerald-600" },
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
                        <FiZap className="text-rose-500 text-lg" />
                        <h3 className="text-slate-800 font-bold text-base">Side Notifications (Ticker)</h3>
                    </div>
                    <button onClick={() => setModal("add")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiPlus /> Add Notification
                    </button>
                </div>

                {/* Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3 flex items-start gap-3">
                    <FiZap className="text-blue-500 text-lg flex-shrink-0 mt-0.5" />
                    <p className="text-blue-600 text-sm">
                        These notifications appear as a <strong>floating ticker</strong> on the bottom-left of user dashboard — cycling through all active texts one by one.
                    </p>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                                    <th className="text-left px-5 py-3">#</th>
                                    <th className="text-left px-5 py-3">Text</th>
                                    <th className="text-left px-5 py-3">Created</th>
                                    <th className="text-left px-5 py-3">Status</th>
                                    <th className="text-left px-5 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array(5).fill(0).map((_, i) => (
                                        <tr key={i} className="border-t border-slate-50">
                                            <td className="px-5 py-4"><Skeleton width={16} height={12} borderRadius={4} /></td>
                                            <td className="px-5 py-4"><Skeleton width={280} height={14} borderRadius={6} /></td>
                                            <td className="px-5 py-4"><Skeleton width={80} height={12} borderRadius={6} /></td>
                                            <td className="px-5 py-4"><Skeleton width={60} height={24} borderRadius={20} /></td>
                                            <td className="px-5 py-4"><div className="flex gap-2"><Skeleton width={32} height={32} borderRadius={12} /><Skeleton width={32} height={32} borderRadius={12} /><Skeleton width={32} height={32} borderRadius={12} /></div></td>
                                        </tr>
                                    ))
                                ) : notifs.length === 0 ? (
                                    <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">No notifications yet.</td></tr>
                                ) : notifs.map((n, i) => (
                                    <tr key={n._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                                        <td className="px-5 py-4 text-slate-400 text-xs">{i + 1}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${n.active ? "bg-emerald-400" : "bg-slate-300"}`} />
                                                <span className="text-slate-700 font-medium text-sm">{n.text}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-slate-400 text-xs">
                                            {new Date(n.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${n.active ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"
                                                }`}>{n.active ? "Active" : "Inactive"}</span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => toggleActive(n._id, n.active)}
                                                    className={`text-2xl cursor-pointer transition-colors ${n.active ? "text-emerald-500" : "text-slate-300"}`}>
                                                    {n.active ? <FiToggleRight /> : <FiToggleLeft />}
                                                </button>
                                                <button onClick={() => setModal(n)}
                                                    className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 transition-all cursor-pointer">
                                                    <FiEdit2 className="text-base" />
                                                </button>
                                                <button onClick={() => setDeleteId(n._id)}
                                                    className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer">
                                                    <FiTrash2 className="text-base" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ManageNotifications;