// src/pages/admin/Users.jsx

import React, { useState, useEffect } from "react";
import {
  FiSearch, FiUsers, FiEye, FiEdit2, FiCheckCircle,
  FiSlash, FiTrash2, FiChevronLeft, FiChevronRight,
  FiX, FiArrowDownCircle, FiArrowUpCircle, FiList,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PER_PAGE = 5;

const STATUS_STYLES = {
  active: "bg-emerald-100 text-emerald-600",
  Active: "bg-emerald-100 text-emerald-600",
  banned: "bg-red-100 text-red-500",
  Banned: "bg-red-100 text-red-500",
  pending: "bg-amber-100 text-amber-500",
  Pending: "bg-amber-100 text-amber-500",
  Completed: "bg-emerald-100 text-emerald-600",
  Approved: "bg-blue-100 text-blue-600",
  Rejected: "bg-red-100 text-red-500",
  credit: "bg-emerald-100 text-emerald-600",
  debit: "bg-red-100 text-red-500",
};

// ─── View Modal ───────────────────────────────────────────────
const ViewModal = ({ user, onClose }) => {
  const [tab, setTab] = useState("info");
  const [transactions, setTrans] = useState([]);
  const [loadingTx, setLoadingTx] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    if (tab === "transactions") {
      setLoadingTx(true);
      api.get(`/admin/users/${user._id}/transactions`)
        .then(res => setTrans(res.data.data || []))
        .catch(() => setTrans([]))
        .finally(() => setLoadingTx(false));
    }
  }, [tab]);


  if (!user) return null;
  console.log(user);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">

        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white font-extrabold text-2xl flex-shrink-0">
              {user.firstName?.[0] || "U"}
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">{user.firstName} {user.lastName}</h3>
              <p className="text-white/70 text-sm">@{user.username}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer">
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          {[
            { key: "info", label: "Info", icon: <FiUsers className="text-sm" /> },
            { key: "finance", label: "Finance", icon: <FiArrowUpCircle className="text-sm" /> },
            { key: "transactions", label: "Transactions", icon: <FiList className="text-sm" /> },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-all cursor-pointer border-b-2 ${tab === t.key
                ? "border-purple-500 text-[#FF6B00]"
                : "border-transparent text-slate-400 hover:text-slate-600"
                }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="max-h-[55vh] overflow-y-auto">

          {/* INFO */}
          {tab === "info" && (
            <div className="px-6 py-4 flex flex-col gap-0">
              {[
                ["Full Name", `${user.firstName} ${user.lastName}`],
                ["Username", `@${user.username}`],
                ["Email", user.email],
                ["Phone", user.phone],
                ["Country", user.country],
                ["Level", `Level ${user.level}`],
                ["Referrals", user.referralCount || 0],
                ["Status", user.status],
                ["Joined", new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center py-3 border-b border-slate-50">
                  <span className="text-slate-400 text-sm w-28 flex-shrink-0">{label}</span>
                  <span className={`font-semibold text-sm text-right ${label === "Status"
                    ? (user.status === "active" || user.status === "Active") ? "text-emerald-600" : "text-red-500"
                    : "text-slate-800"
                    }`}>{val}</span>
                </div>
              ))}
            </div>
          )}

          {/* FINANCE */}
          {tab === "finance" && (
            <div className="px-6 py-5 flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-purple-50 rounded-2xl px-4 py-4 flex flex-col gap-1">
                  <p className="text-purple-400 text-xs font-semibold uppercase tracking-wide">Balance</p>
                  <p className="text-purple-700 font-extrabold text-lg">Rs {Number(user.balance || 0).toLocaleString()}</p>
                </div>
                <div className="bg-emerald-50 rounded-2xl px-4 py-4 flex flex-col gap-1">
                  <p className="text-emerald-400 text-xs font-semibold uppercase tracking-wide">Deposited</p>
                  <p className="text-emerald-700 font-extrabold text-lg">Rs {Number(user.totalDeposit || 0).toLocaleString()}</p>
                </div>
                <div className="bg-rose-50 rounded-2xl px-4 py-4 flex flex-col gap-1">
                  <p className="text-rose-400 text-xs font-semibold uppercase tracking-wide">Withdrawn</p>
                  <p className="text-rose-700 font-extrabold text-lg">Rs {Number(user.totalWithdraw || 0).toLocaleString()}</p>
                </div>
              </div>
              {[
                ["Current Balance", `Rs ${Number(user.balance || 0).toLocaleString()}`],
                ["Total Deposited", `Rs ${Number(user.totalDeposit || 0).toLocaleString()}`],
                ["Total Withdrawn", `Rs ${Number(user.totalWithdraw || 0).toLocaleString()}`],
                ["Net Earnings", `Rs ${(Number(user.totalDeposit || 0) - Number(user.totalWithdraw || 0)).toLocaleString()}`],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center py-3 border-b border-slate-50">
                  <span className="text-slate-400 text-sm">{label}</span>
                  <span className="text-slate-800 font-bold text-sm">{val}</span>
                </div>
              ))}
            </div>
          )}

          {/* TRANSACTIONS */}
          {tab === "transactions" && (
            <div className="px-4 py-4">
              {loadingTx ? (
                <div className="flex flex-col gap-3 py-2">
                  {Array(4).fill(0).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3">
                      <Skeleton width={40} height={40} borderRadius={12} />
                      <div className="flex-1 flex flex-col gap-1.5">
                        <Skeleton width={140} height={12} borderRadius={6} />
                        <Skeleton width={100} height={10} borderRadius={6} />
                      </div>
                      <Skeleton width={70} height={20} borderRadius={8} />
                    </div>
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10">
                  <FiList className="text-slate-200 text-4xl" />
                  <p className="text-slate-400 text-sm">No transactions yet</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {transactions.map((tx) => (
                    <div key={tx._id} className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${tx.type === "credit"
                        ? "bg-gradient-to-br from-emerald-400 to-green-500"
                        : "bg-gradient-to-br from-rose-400 to-red-500"
                        }`}>
                        {tx.type === "credit"
                          ? <FiArrowDownCircle className="text-lg" />
                          : <FiArrowUpCircle className="text-lg" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-800 font-semibold text-sm">{tx.label}</p>
                        <p className="text-slate-400 text-xs">
                          {tx.method} · {new Date(tx.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`font-bold text-sm ${tx.type === "credit" ? "text-emerald-600" : "text-rose-500"}`}>
                          {tx.type === "credit" ? "+" : "-"}Rs {tx.amount?.toLocaleString()}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[tx.type]}`}>
                          {tx.type === "credit" ? "Credited" : "Debited"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 pb-5 pt-3">
          <button onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Edit Modal ───────────────────────────────────────────────
const EditModal = ({ user, onClose, onSave, saving }) => {
  const [form, setForm] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    username: user.username || "",
    email: user.email || "",
    phone: user.phone || "",
    country: user.country || "",
    level: user.level || 0,
    balance: user.balance || 0,
    totalDeposit: user.totalDeposit || 0,
    totalWithdraw: user.totalWithdraw || 0,
    status: user.status || "active",
  });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">

        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">Edit — {user.firstName} {user.lastName}</h3>
          <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">First Name</label>
              <input name="firstName" value={form.firstName} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Last Name</label>
              <input name="lastName" value={form.lastName} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Email</label>
            <input name="email" value={form.email} onChange={handle}
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Phone</label>
              <input name="phone" value={form.phone} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Country</label>
              <input name="country" value={form.country} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Level</label>
              <select name="level" value={form.level} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                {[0, 1, 2, 3, 4, 5].map(l => <option key={l} value={l}>Level {l}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Balance (Rs)</label>
              <input name="balance" type="number" value={form.balance} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Total Deposit (Rs)</label>
              <input name="totalDeposit" type="number" value={form.totalDeposit} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Total Withdraw (Rs)</label>
              <input name="totalWithdraw" type="number" value={form.totalWithdraw} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Status</label>
            <select name="status" value={form.status} onChange={handle}
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
              <option value="active">Active</option>
              <option value="banned">Banned</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="px-6 pb-6 pt-2 flex gap-3">
          <button onClick={() => onSave(user._id, form)} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-purple-600 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiCheckCircle /> {saving ? "Saving..." : "Save Changes"}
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

// ─── Main Users ───────────────────────────────────────────────
const Users = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setFilter] = useState("All");
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = async (p = 1, q = "", s = "All") => {
    setLoading(true);
    try {
      const status = s !== "All" ? `&status=${s.toLowerCase()}` : "";
      const res = await api.get(`/admin/users?page=${p}&limit=${PER_PAGE}&search=${q}${status}`);
      console.log("USERS RESPONSE:", res.data);
      const d = res.data.data;
      setUsers(d.users || d || []);
      setTotalPages(d.totalPages || 1);
      setTotalUsers(d.total || (d.users || d || []).length);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(page, search, statusFilter); }, [page]);

  const handleSearch = (val) => {
    setSearch(val);
    setPage(1);
    fetchUsers(1, val, statusFilter);
  };

  const handleFilter = (val) => {
    setFilter(val);
    setPage(1);
    fetchUsers(1, search, val);
  };

  const handleSave = async (id, form) => {
    setSaving(true);
    try {
      const res = await api.put(`/admin/users/${id}`, form);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, ...res.data.data } : u));
      setEditUser(null);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const toggleBan = async (id, currentStatus) => {
    const newStatus = (currentStatus === "active" || currentStatus === "Active") ? "banned" : "active";
    try {
      await api.patch(`/admin/users/${id}/status`, { status: newStatus });
      setUsers(prev => prev.map(u => u._id === id ? { ...u, status: newStatus } : u));
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      {viewUser && <ViewModal user={viewUser} onClose={() => setViewUser(null)} />}
      {editUser && <EditModal user={editUser} onClose={() => setEditUser(null)} onSave={handleSave} saving={saving} />}

      <div className="flex flex-col gap-5">

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Users", value: totalUsers, bg: "bg-blue-50", color: "text-blue-600" },
            { label: "Active", value: users.filter(u => u.status === "active" || u.status === "Active").length, bg: "bg-emerald-50", color: "text-emerald-600" },
            { label: "Banned", value: users.filter(u => u.status === "banned" || u.status === "Banned").length, bg: "bg-red-50", color: "text-red-500" },
            { label: "Total Balance", value: `Rs ${users.reduce((s, u) => s + Number(u.balance || 0), 0).toLocaleString()}`, bg: "bg-purple-50", color: "text-[#FF6B00]" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
              <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiUsers className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">All Users</h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <FiSearch className="text-slate-400 text-base flex-shrink-0" />
                <input type="text" placeholder="Search name, email, phone..."
                  value={search} onChange={(e) => handleSearch(e.target.value)}
                  className="bg-transparent outline-none text-sm text-slate-700 w-44" />
              </div>
              <select value={statusFilter} onChange={(e) => handleFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Banned">Banned</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">User</th>
                  <th className="text-left px-5 py-3">Username</th>
                  <th className="text-left px-5 py-3">Phone</th>
                  <th className="text-left px-5 py-3">Level</th>
                  <th className="text-left px-5 py-3">Balance</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-t border-slate-50">
                      <td className="px-5 py-4"><Skeleton width={16} height={12} borderRadius={4} /></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton width={36} height={36} borderRadius={50} />
                          <div className="flex flex-col gap-1">
                            <Skeleton width={110} height={12} borderRadius={6} />
                            <Skeleton width={150} height={10} borderRadius={6} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><Skeleton width={80} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={100} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={50} height={24} borderRadius={20} /></td>
                      <td className="px-5 py-4"><Skeleton width={70} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={60} height={24} borderRadius={20} /></td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          {Array(4).fill(0).map((_, j) => <Skeleton key={j} width={32} height={32} borderRadius={12} />)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">No users found.</td></tr>
                ) : users.map((user, i) => (
                  <tr key={user._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.firstName?.[0] || "U"}
                        </div>
                        <div>
                          <p className="text-slate-800 font-semibold">{user.firstName} {user.lastName}</p>
                          <p className="text-slate-400 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-500 text-xs">@{user.username}</td>
                    <td className="px-5 py-4 text-slate-500">{user.phone}</td>

                    <td className="px-5 py-4">
                      <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2.5 py-1 rounded-full">
                        Lv {user.level}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-[#FF6B00] font-bold">Rs {Number(user.balance || 0).toLocaleString()}</td>

                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES[user.status] || "bg-slate-100 text-slate-500"}`}>
                        {user.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setViewUser(user)} title="View"
                          className="w-8 h-8 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer">
                          <FiEye className="text-base" />
                        </button>
                        <button onClick={() => setEditUser(user)} title="Edit"
                          className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center hover:bg-amber-100 transition-all cursor-pointer">
                          <FiEdit2 className="text-base" />
                        </button>
                        <button onClick={() => toggleBan(user._id, user.status)} title={user.status === "active" ? "Ban" : "Unban"}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${user.status === "active" || user.status === "Active"
                            ? "bg-orange-50 text-orange-500 hover:bg-orange-100"
                            : "bg-emerald-50 text-emerald-500 hover:bg-emerald-100"
                            }`}>
                          {user.status === "active" || user.status === "Active"
                            ? <FiSlash className="text-base" />
                            : <FiCheckCircle className="text-base" />
                          }
                        </button>
                        <button onClick={() => deleteUser(user._id)} title="Delete"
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
              <p className="text-slate-400 text-xs">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer">
                  <FiChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${p === page ? "bg-gradient-to-br from-rose-500 to-purple-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}>{p}</button>
                ))}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer">
                  <FiChevronRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Users;