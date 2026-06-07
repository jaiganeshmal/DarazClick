// src/pages/admin/UserRequests.jsx

import React, { useState, useEffect } from "react";
import {
  FiUserPlus, FiSearch, FiCheckCircle, FiXCircle, FiEye,
  FiChevronLeft, FiChevronRight,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PER_PAGE = 5;

// ─── User Detail Modal ────────────────────────────────────────
const UserModal = ({ user, onClose, onApprove, onReject, loading }) => {
  if (!user) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">

        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-white font-extrabold text-2xl">
            {user.firstName?.[0] || "U"}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">{user.firstName} {user.lastName}</h3>
            <p className="text-white/70 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="px-6 py-5 flex flex-col gap-1">
          {[
            ["Mobile", user.phone],
            ["Referral Code", user.referralCode],
            ["Joined", new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })],
            ["Status", "Pending Approval"],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between items-center py-2.5 border-b border-slate-50">
              <span className="text-slate-400 text-sm">{label}</span>
              <span className={`font-semibold text-sm ${label === "Status" ? "text-amber-500" : "text-slate-800"}`}>
                {val}
              </span>
            </div>
          ))}
        </div>

        <div className="px-6 pb-4 flex gap-3">
          <button onClick={() => { onApprove(user._id); onClose(); }} disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiCheckCircle />
            {loading ? "..." : "Approve"}
          </button>
          <button onClick={() => { onReject(user._id); onClose(); }} disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-red-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
            <FiXCircle />
            {loading ? "..." : "Reject"}
          </button>
        </div>

        <div className="px-6 pb-6">
          <button onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main UserRequests ────────────────────────────────────────
const UserRequests = () => {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRequests = async (p = 1, q = "") => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/user-requests?page=${p}&limit=${PER_PAGE}&search=${q}`);
      const d = res.data.data;
      setRequests(d.users || d || []);
      setTotalPages(d.totalPages || 1);
      setTotal(d.total || (d.users || d || []).length);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(page, search); }, [page]);

  const handleSearch = (val) => {
    setSearch(val);
    setPage(1);
    fetchRequests(1, val);
  };

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await api.patch(`/admin/user-requests/${id}/approve`);
      setRequests(prev => prev.filter(r => r._id !== id));
      setTotal(prev => prev - 1);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(true);
    try {
      await api.patch(`/admin/user-requests/${id}/reject`);
      setRequests(prev => prev.filter(r => r._id !== id));
      setTotal(prev => prev - 1);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <UserModal
        user={selected}
        onClose={() => setSelected(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        loading={actionLoading}
      />

      <div className="flex flex-col gap-5">

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Pending", value: total, bg: "bg-amber-50", color: "text-amber-500" },
            {
              label: "Today's Requests", value: requests.filter(r => {
                const today = new Date().toDateString();
                return new Date(r.createdAt).toDateString() === today;
              }).length, bg: "bg-blue-50", color: "text-blue-600"
            },
            { label: "Showing Now", value: requests.length, bg: "bg-emerald-50", color: "text-emerald-600" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
              <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* TABLE CARD */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiUserPlus className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">New User Requests</h3>
              {total > 0 && (
                <span className="bg-amber-100 text-amber-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {total} pending
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <FiSearch className="text-slate-400 text-base flex-shrink-0" />
              <input type="text" placeholder="Search name or email..."
                value={search} onChange={(e) => handleSearch(e.target.value)}
                className="bg-transparent outline-none text-sm text-slate-700 w-44" />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">User</th>
                  <th className="text-left px-5 py-3">Mobile</th>
                  <th className="text-left px-5 py-3">Referral Code</th>
                  <th className="text-left px-5 py-3">Joined</th>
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
                      <td className="px-5 py-4"><Skeleton width={100} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={70} height={24} borderRadius={20} /></td>
                      <td className="px-5 py-4"><Skeleton width={90} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          {Array(3).fill(0).map((_, j) => <Skeleton key={j} width={32} height={32} borderRadius={12} />)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : requests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-14">
                      <div className="flex flex-col items-center gap-2">
                        <FiUserPlus className="text-slate-200 text-5xl" />
                        <p className="text-slate-400 text-sm">No pending requests</p>
                      </div>
                    </td>
                  </tr>
                ) : requests.map((user, i) => (
                  <tr key={user._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {user.firstName?.[0] || "U"}
                        </div>
                        <div>
                          <p className="text-slate-800 font-semibold">{user.firstName} {user.lastName}</p>
                          <p className="text-slate-400 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-500">{user.phone}</td>

                    <td className="px-5 py-4">
                      <span className="bg-indigo-50 text-indigo-500 text-xs font-bold px-2.5 py-1 rounded-full">
                        {user.referralCode}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setSelected(user)} title="View"
                          className="w-8 h-8 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer">
                          <FiEye className="text-base" />
                        </button>
                        <button onClick={() => handleApprove(user._id)} title="Approve" disabled={actionLoading}
                          className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center hover:bg-emerald-100 transition-all cursor-pointer disabled:opacity-50">
                          <FiCheckCircle className="text-base" />
                        </button>
                        <button onClick={() => handleReject(user._id)} title="Reject" disabled={actionLoading}
                          className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer disabled:opacity-50">
                          <FiXCircle className="text-base" />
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
              <p className="text-slate-400 text-xs">Page {page} of {totalPages}</p>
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

export default UserRequests;