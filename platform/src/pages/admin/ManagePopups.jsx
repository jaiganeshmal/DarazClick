// src/pages/admin/ManagePopups.jsx

import React, { useState, useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FiBell, FiPlus, FiEdit2, FiTrash2, FiX,
  FiCheckCircle, FiToggleLeft, FiToggleRight,
} from "react-icons/fi";
import api from "../../services/api";

const BG_OPTIONS = [
  { label: "Rose → Purple",   value: "from-rose-500 to-purple-600"   },
  { label: "Amber → Orange",  value: "from-amber-400 to-orange-500"  },
  { label: "Green → Emerald", value: "from-emerald-400 to-green-600" },
  { label: "Blue → Indigo",   value: "from-blue-500 to-indigo-600"   },
  { label: "Pink → Cyan",     value: "from-pink-500 to-cyan-500"     },
];

const EMPTY_FORM = { title: "", message: "", bgColor: BG_OPTIONS[0].value, active: true, showEvery: 3 };

// ─── Skeleton ─────────────────────────────────────────────────
const PopupsSkeleton = () => (
  <div className="flex flex-col gap-5">
    {/* Stats */}
    <div className="grid grid-cols-3 gap-4">
      {Array(3).fill(0).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl px-5 py-4 flex flex-col gap-2">
          <Skeleton width={80} height={10} borderRadius={6} />
          <Skeleton width={40} height={24} borderRadius={8} />
        </div>
      ))}
    </div>
    {/* Header */}
    <div className="flex items-center justify-between">
      <Skeleton width={120} height={18} borderRadius={8} />
      <Skeleton width={110} height={38} borderRadius={12} />
    </div>
    {/* Cards */}
    {Array(3).fill(0).map((_, i) => (
      <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <Skeleton height={72} borderRadius={0} />
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <Skeleton width={60} height={10} borderRadius={6} />
              <Skeleton width={30} height={14} borderRadius={6} />
            </div>
            <div className="flex flex-col gap-1">
              <Skeleton width={50} height={10} borderRadius={6} />
              <Skeleton width={80} height={14} borderRadius={6} />
            </div>
            <Skeleton width={60} height={24} borderRadius={20} />
          </div>
          <div className="flex items-center gap-2">
            {Array(3).fill(0).map((_, j) => <Skeleton key={j} width={32} height={32} borderRadius={12} />)}
          </div>
        </div>
      </div>
    ))}
  </div>
);

// ─── Popup Modal ──────────────────────────────────────────────
const PopupModal = ({ popup, onClose, onSave, saving }) => {
  const [form, setForm] = useState(popup || EMPTY_FORM);
  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">{popup?._id ? "Edit Popup" : "Add New Popup"}</h3>
          <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
        </div>
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Popup Title</label>
            <input name="title" value={form.title} onChange={handle} placeholder="e.g. Welcome Bonus!"
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Message Text</label>
            <textarea name="message" value={form.message} onChange={handle} rows={3}
              placeholder="e.g. user_abc123 → Successfully Withdraw Rs 3,000 · Level 2"
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Background Color</label>
              <select name="bgColor" value={form.bgColor} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                {BG_OPTIONS.map(b => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Show Every (sec)</label>
              <input name="showEvery" type="number" value={form.showEvery} onChange={handle} min={1}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Status</label>
            <select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Preview</label>
            <div className={`bg-gradient-to-r ${form.bgColor} rounded-2xl px-5 py-4 flex flex-col gap-1`}>
              <p className="text-white font-bold text-sm">{form.title || "Popup Title"}</p>
              <p className="text-white/80 text-xs">{form.message || "Popup message will appear here..."}</p>
            </div>
          </div>
        </div>
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={() => onSave(form)} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiCheckCircle /> {saving ? "Saving..." : "Save Popup"}
          </button>
          <button onClick={onClose} className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">Cancel</button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ManagePopups ────────────────────────────────────────
const ManagePopups = () => {
  const [popups, setPopups]     = useState([]);
  const [modal, setModal]       = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");

  const fetchPopups = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/popups");
      setPopups(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPopups(); }, []);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (modal?._id) {
        const res = await api.put(`/admin/popups/${modal._id}`, form);
        setPopups(prev => prev.map(p => p._id === modal._id ? res.data.data : p));
      } else {
        const res = await api.post("/admin/popups", form);
        setPopups(prev => [res.data.data, ...prev]);
      }
      setModal(null);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id, current) => {
    try {
      await api.put(`/admin/popups/${id}`, { active: !current });
      setPopups(prev => prev.map(p => p._id === id ? { ...p, active: !current } : p));
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/popups/${id}`);
      setPopups(prev => prev.filter(p => p._id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  if (loading) return <PopupsSkeleton />;

  return (
    <>
      {modal && (
        <PopupModal popup={modal === "add" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} saving={saving} />
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="text-slate-800 font-bold text-lg text-center">Delete Popup?</h3>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-bold hover:opacity-90 cursor-pointer">Delete</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {error && <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>}

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Popups",    value: popups.length,                      bg: "bg-slate-50",   color: "text-slate-700"   },
            { label: "Active Popups",   value: popups.filter(p => p.active).length, bg: "bg-emerald-50", color: "text-emerald-600" },
            { label: "Inactive Popups", value: popups.filter(p => !p.active).length,bg: "bg-red-50",     color: "text-red-500"     },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
              <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiBell className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Login Popups</h3>
          </div>
          <button onClick={() => setModal("add")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiPlus /> Add Popup
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {popups.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">No popups yet.</p>
          ) : popups.map((popup) => (
            <div key={popup._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className={`bg-gradient-to-r ${popup.bgColor} px-5 py-4`}>
                <p className="text-white font-bold text-base">{popup.title}</p>
                <p className="text-white/80 text-sm mt-1">{popup.message}</p>
              </div>
              <div className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-slate-400 text-xs">Show Every</p>
                    <p className="text-slate-700 font-bold text-sm">{popup.showEvery}s</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs">Created</p>
                    <p className="text-slate-700 font-bold text-sm">
                      {new Date(popup.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${popup.active ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"}`}>
                    {popup.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleActive(popup._id, popup.active)}
                    className={`text-2xl cursor-pointer transition-colors ${popup.active ? "text-emerald-500" : "text-slate-300"}`}>
                    {popup.active ? <FiToggleRight /> : <FiToggleLeft />}
                  </button>
                  <button onClick={() => setModal(popup)} className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 transition-all cursor-pointer">
                    <FiEdit2 className="text-base" />
                  </button>
                  <button onClick={() => setDeleteId(popup._id)} className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer">
                    <FiTrash2 className="text-base" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ManagePopups;