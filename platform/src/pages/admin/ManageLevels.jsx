import React, { useState, useEffect } from "react";
import {
  FiSettings, FiPlus, FiEdit2, FiTrash2, FiX,
  FiCheckCircle, FiLock, FiUnlock, FiAward,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const LEVEL_GRADIENTS = [
  "from-slate-500 to-slate-700",
  "from-amber-600 to-orange-700",
  "from-slate-400 to-slate-500",
  "from-yellow-400 to-amber-500",
  "from-cyan-400 to-blue-500",
  "from-indigo-400 to-purple-600",
];

const EMPTY_FORM = { level: "", name: "", referralsRequired: 0, dailyTasks: 1, taskReward: 0, active: true };

// ─── Level Modal ──────────────────────────────────────────────
const LevelModal = ({ level, onClose, onSave, saving, existingLevels }) => {
  const [form, setForm] = useState(level || EMPTY_FORM);
  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = () => {
    if (!form.name) return toast.error("Level name required.");
    if (form.level === "") return toast.error("Level number required.");
    if (!level?._id) {
      const exists = existingLevels.find(l => Number(l.level) === Number(form.level));
      if (exists) return toast.error(`Level ${form.level} already exists.`);
    }
    onSave({
      ...form,
      level: Number(form.level),
      referralsRequired: Number(form.referralsRequired),
      dailyTasks: Number(form.dailyTasks),
      taskReward: Number(form.taskReward),
    });
  };

  const grad = LEVEL_GRADIENTS[Number(form.level)] || LEVEL_GRADIENTS[0];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className={`bg-gradient-to-r ${grad} px-6 py-5 flex items-center justify-between`}>
          <div>
            <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">
              {level?._id ? "Edit Level" : "Create New Level"}
            </p>
            <h3 className="text-white font-bold text-xl mt-0.5">{form.name || "New Level"}</h3>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Level Number</label>
              <input name="level" type="number" min="0" value={form.level} onChange={handle} placeholder="e.g. 0, 1, 2..."
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Level Name</label>
              <input name="name" value={form.name} onChange={handle} placeholder="e.g. Bronze"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Referrals Required</label>
              <input name="referralsRequired" type="number" min="0" value={form.referralsRequired} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
              <p className="text-slate-400 text-xs">0 = no referrals needed</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Daily Tasks</label>
              <input name="dailyTasks" type="number" min="1" value={form.dailyTasks} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Task Reward (Rs)</label>
              <input name="taskReward" type="number" min="0" value={form.taskReward} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Status</label>
              <select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>

          {/* Preview */}
          <div className={`bg-gradient-to-r ${grad} rounded-2xl px-4 py-3`}>
            <p className="text-white/70 text-xs font-semibold mb-2">Preview</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Level", value: form.level !== "" ? form.level : "—" },
                { label: "Tasks/Day", value: form.dailyTasks || "—" },
                { label: "Reward", value: form.taskReward ? `Rs ${form.taskReward}` : "—" },
              ].map(s => (
                <div key={s.label} className="bg-white/15 rounded-xl px-2 py-2">
                  <p className="text-white/60 text-xs">{s.label}</p>
                  <p className="text-white font-extrabold text-sm">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={handleSave} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiCheckCircle /> {saving ? "Saving..." : level?._id ? "Save Changes" : "Create Level"}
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

// ─── Level Card ───────────────────────────────────────────────
const LevelCard = ({ level, onEdit, onToggle, onDelete }) => {
  const grad = LEVEL_GRADIENTS[level.level] || LEVEL_GRADIENTS[0];
  return (
    <div className={`bg-white rounded-2xl shadow-sm overflow-hidden border-2 ${level.active ? "border-slate-100" : "border-dashed border-slate-200"}`}>
      <div className={`bg-gradient-to-r ${grad} px-5 py-4 flex items-center justify-between`}>
        <div>
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Level {level.level}</p>
          <h3 className="text-white font-extrabold text-xl">{level.name}</h3>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
          <FiAward className="text-white text-2xl" />
        </div>
      </div>

      <div className="px-4 py-4 grid grid-cols-3 gap-2">
        {[
          { label: "Referrals", value: level.referralsRequired === 0 ? "None" : level.referralsRequired },
          { label: "Daily Tasks", value: level.dailyTasks },
          { label: "Per Task", value: `Rs ${level.taskReward}` },
        ].map(s => (
          <div key={s.label} className="bg-slate-50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-slate-400 text-xs font-semibold">{s.label}</p>
            <p className="text-slate-800 font-extrabold text-sm mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="px-4 pb-4 flex items-center gap-2">
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${level.active ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"}`}>
          {level.active ? "Active" : "Inactive"}
        </span>
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={() => onEdit(level)}
            className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 cursor-pointer transition-all">
            <FiEdit2 className="text-sm" />
          </button>
          <button onClick={() => onToggle(level._id, level.active)}
            className={`w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer transition-all ${level.active ? "bg-slate-100 text-slate-400 hover:bg-slate-200" : "bg-emerald-50 text-emerald-500 hover:bg-emerald-100"}`}>
            {level.active ? <FiLock className="text-sm" /> : <FiUnlock className="text-sm" />}
          </button>
          <button onClick={() => onDelete(level._id)}
            className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 cursor-pointer transition-all">
            <FiTrash2 className="text-sm" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ManageLevels ────────────────────────────────────────
const ManageLevels = () => {
  const [levels, setLevels] = useState([]);
  const [modal, setModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // fetchLevels
  const fetchLevels = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/levels");
      setLevels(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLevels(); }, []);

  // handleSave
  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (modal?._id) {
        const res = await api.put(`/admin/levels/${modal._id}`, form);
        setLevels(prev => prev.map(l => l._id === modal._id ? res.data.data : l));
        toast.success("Level updated successfully!");
      } else {
        const res = await api.post("/admin/levels", form);
        setLevels(prev => [...prev, res.data.data]);
        toast.success("Level created successfully!");
      }
      setModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // handleToggle
  const handleToggle = async (id, current) => {
    try {
      await api.put(`/admin/levels/${id}`, { active: !current });
      setLevels(prev => prev.map(l => l._id === id ? { ...l, active: !current } : l));
      toast.success(`Level ${!current ? "activated" : "deactivated"}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  // handleDelete
  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/levels/${id}`);
      setLevels(prev => prev.filter(l => l._id !== id));
      setDeleteId(null);
      toast.success("Level deleted successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  const sorted = [...levels].sort((a, b) => a.level - b.level);
  const maxTasks = levels.length ? Math.max(...levels.map(l => l.dailyTasks)) : 0;
  const maxReward = levels.length ? Math.max(...levels.map(l => l.taskReward)) : 0;

  return (
    <>
      {modal && (
        <LevelModal
          level={modal === "add" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saving={saving}
          existingLevels={levels}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="text-slate-800 font-bold text-lg text-center">Delete Level?</h3>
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
            { label: "Total Levels", value: levels.length, bg: "bg-slate-50", color: "text-slate-700" },
            { label: "Active", value: levels.filter(l => l.active).length, bg: "bg-emerald-50", color: "text-emerald-600" },
            { label: "Max Tasks/Day", value: maxTasks, bg: "bg-purple-50", color: "text-purple-600" },
            { label: "Max Reward", value: `Rs ${maxReward}`, bg: "bg-orange-50", color: "text-orange-600" },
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
            <FiSettings className="text-orange-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Manage Levels</h3>
          </div>
          <button onClick={() => setModal("add")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiPlus /> Create Level
          </button>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <Skeleton height={80} borderRadius={0} />
                <div className="px-4 py-4 grid grid-cols-3 gap-2">
                  {[1, 2, 3].map(j => <Skeleton key={j} height={60} borderRadius={12} />)}
                </div>
                <div className="px-4 pb-4 flex items-center gap-2">
                  <Skeleton width={60} height={24} borderRadius={99} />
                  <div className="flex gap-2 ml-auto">
                    {[1, 2, 3].map(j => <Skeleton key={j} width={32} height={32} borderRadius={12} />)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sorted.map((level) => (
              <LevelCard key={level._id} level={level}
                onEdit={(l) => setModal(l)}
                onToggle={handleToggle}
                onDelete={(id) => setDeleteId(id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ManageLevels;