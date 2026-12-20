import React, { useState, useEffect } from "react";
import {
  FiDollarSign, FiSearch, FiCheckCircle, FiXCircle,
  FiEye, FiChevronLeft, FiChevronRight,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const PER_PAGE = 5;

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-600",
  Pending: "bg-amber-100 text-amber-600",
  approved: "bg-emerald-100 text-emerald-600",
  Approved: "bg-emerald-100 text-emerald-600",
  rejected: "bg-red-100 text-red-500",
  Rejected: "bg-red-100 text-red-500",
};

const DetailModal = ({ req, onClose, onApprove, onReject, loading }) => {
  if (!req) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5">
          <h3 className="text-white font-bold text-lg">Withdrawal Details</h3>
          <p className="text-white/70 text-sm mt-1">
            {req.userId?.firstName} {req.userId?.lastName} — {req.userId?.email}
          </p>
        </div>
        <div className="px-6 py-5 flex flex-col gap-1">
          {[
            ["Amount", `Rs ${req.amount?.toLocaleString()}`],
            ["Method", req.method],
            ["Account Title", req.accountTitle],
            ["Account", req.account],
            ["Date", new Date(req.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })],
            ["Status", req.status],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between py-2.5 border-b border-slate-50">
              <span className="text-slate-400 text-sm">{label}</span>
              <span className={`font-semibold text-sm ${label === "Status" ? (STATUS_STYLES[val] || "text-slate-800").split(" ").find(c => c.startsWith("text-")) : "text-slate-800"
                }`}>{val}</span>
            </div>
          ))}
        </div>
        {(req.status === "pending" || req.status === "Pending") && (
          <div className="px-6 pb-4 flex gap-3">
            <button onClick={() => { onApprove(req._id); onClose(); }} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
              <FiCheckCircle /> {loading ? "..." : "Approve"}
            </button>
            <button onClick={() => { onReject(req._id); onClose(); }} disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-red-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
              <FiXCircle /> {loading ? "..." : "Reject"}
            </button>
          </div>
        )}
        <div className="px-6 pb-6">
          <button onClick={onClose} className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const WithdrawRequests = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Pending");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // fetchData
  const fetchData = async (p = 1, s = "All") => {
    setLoading(true);
    try {
      const status = s !== "All" ? `&status=${s.toLowerCase()}` : "";
      const res = await api.get(`/admin/withdrawals?page=${p}&limit=${PER_PAGE}${status}`);
      const d = res.data.data;
      setItems(d.withdrawals || d || []);
      setTotalPages(d.totalPages || 1);

      const [pending, approved, rejected, total] = await Promise.all([
        api.get("/admin/withdrawals?status=pending&limit=1"),
        api.get("/admin/withdrawals?status=approved&limit=1"),
        api.get("/admin/withdrawals?status=rejected&limit=1"),
        api.get("/admin/withdrawals?limit=1"),
      ]);
      setStats({
        total: total.data.data?.total || 0,
        pending: pending.data.data?.total || 0,
        approved: approved.data.data?.total || 0,
        rejected: rejected.data.data?.total || 0,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(page, filter); }, [page, filter]);

  // handleApprove
  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await api.patch(`/admin/withdrawals/${id}/approve`);
      setItems(prev =>
        filter === "Pending"
          ? prev.filter(r => r._id !== id)
          : prev.map(r => r._id === id ? { ...r, status: "approved" } : r)
      );
      setStats(prev => ({ ...prev, pending: prev.pending - 1, approved: prev.approved + 1 }));
      toast.success("Withdrawal approved successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };

  // handleReject
  const handleReject = async (id) => {
    setActionLoading(true);
    try {
      await api.patch(`/admin/withdrawals/${id}/reject`);
      setItems(prev =>
        filter === "Pending"
          ? prev.filter(r => r._id !== id)
          : prev.map(r => r._id === id ? { ...r, status: "rejected" } : r)
      );
      setStats(prev => ({ ...prev, pending: prev.pending - 1, rejected: prev.rejected + 1 }));
      toast.success("Withdrawal rejected successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setActionLoading(false);
    }
  };

  // Client-side search filter
  const filtered = items.filter(r => {
    const name = `${r.userId?.firstName || ""} ${r.userId?.lastName || ""}`.toLowerCase();
    const email = (r.userId?.email || "").toLowerCase();
    return name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
  });

  return (
    <>
      <DetailModal
        req={selected}
        onClose={() => setSelected(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        loading={actionLoading}
      />

      <div className="flex flex-col gap-5">

        {/* STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total", value: stats.total, bg: "bg-slate-50", color: "text-slate-700" },
            { label: "Pending", value: stats.pending, bg: "bg-amber-50", color: "text-amber-500" },
            { label: "Approved", value: stats.approved, bg: "bg-emerald-50", color: "text-emerald-600" },
            { label: "Rejected", value: stats.rejected, bg: "bg-red-50", color: "text-red-500" },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
              <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiDollarSign className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">Withdraw Requests</h3>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <FiSearch className="text-slate-400 text-base flex-shrink-0" />
                <input type="text" placeholder="Search..." value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="bg-transparent outline-none text-sm text-slate-700 w-36" />
              </div>
              <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="All">All</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">User</th>
                  <th className="text-left px-5 py-3">Amount</th>
                  <th className="text-left px-5 py-3">Method</th>
                  <th className="text-left px-5 py-3">Account</th>
                  <th className="text-left px-5 py-3">Date</th>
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
                          <Skeleton circle width={36} height={36} />
                          <div><Skeleton width={100} height={12} /><Skeleton width={140} height={10} className="mt-1" /></div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><Skeleton width={70} height={12} /></td>
                      <td className="px-5 py-4"><Skeleton width={80} height={26} borderRadius={20} /></td>
                      <td className="px-5 py-4"><Skeleton width={100} height={12} /><Skeleton width={80} height={10} className="mt-1" /></td>
                      <td className="px-5 py-4"><Skeleton width={80} height={12} /></td>
                      <td className="px-5 py-4"><Skeleton width={70} height={26} borderRadius={20} /></td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <Skeleton width={32} height={32} borderRadius={12} />
                          <Skeleton width={32} height={32} borderRadius={12} />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">No records found.</td></tr>
                ) : filtered.map((r, i) => (
                  <tr key={r._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {r.userId?.firstName?.[0] || "U"}
                        </div>
                        <div>
                          <p className="text-slate-800 font-semibold">{r.userId?.firstName} {r.userId?.lastName}</p>
                          <p className="text-slate-400 text-xs">{r.userId?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-800 font-bold">Rs {r.amount?.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.method === "Easypaisa" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-500"
                        }`}>{r.method}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      <p className="font-medium">{r.accountTitle}</p>
                      <p className="text-xs text-slate-400">{r.account}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES[r.status] || "bg-slate-100 text-slate-500"}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setSelected(r)}
                          className="w-8 h-8 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer">
                          <FiEye className="text-base" />
                        </button>
                        {(r.status === "pending" || r.status === "Pending") && (
                          <>
                            <button onClick={() => handleApprove(r._id)} disabled={actionLoading}
                              className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center hover:bg-emerald-100 transition-all cursor-pointer disabled:opacity-50">
                              <FiCheckCircle className="text-base" />
                            </button>
                            <button onClick={() => handleReject(r._id)} disabled={actionLoading}
                              className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer disabled:opacity-50">
                              <FiXCircle className="text-base" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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

export default WithdrawRequests;