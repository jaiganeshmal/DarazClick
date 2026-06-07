// src/pages/admin/WithdrawalReports.jsx

import React, { useState, useEffect } from "react";
import { FiFileText, FiSearch, FiChevronLeft, FiChevronRight, FiDownload } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PER_PAGE = 5;

const STATUS_STYLES = {
  approved: "bg-emerald-100 text-emerald-600",
  Approved: "bg-emerald-100 text-emerald-600",
  rejected: "bg-red-100 text-red-500",
  Rejected: "bg-red-100 text-red-500",
  pending: "bg-amber-100 text-amber-600",
  Pending: "bg-amber-100 text-amber-600",
};

const WithdrawalReports = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [method, setMethod] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, totalPaid: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async (p = 1, s = "All", m = "All") => {
    setLoading(true);
    try {
      const status = s !== "All" ? `&status=${s.toLowerCase()}` : "";
      const methodQ = m !== "All" ? `&method=${m}` : "";
      const res = await api.get(`/admin/withdrawal-reports?page=${p}&limit=${PER_PAGE}${status}${methodQ}`);
      const d = res.data.data;
      setReports(d.withdrawals || d || []);
      setTotalPages(d.totalPages || 1);
      setStats({
        total: d.total || (d.withdrawals || d || []).length,
        approved: d.approved || 0,
        rejected: d.rejected || 0,
        totalPaid: d.totalPaid || 0,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(page, filter, method); }, [page, filter, method]);

  // Client-side search
  const filtered = reports.filter(r => {
    const name = `${r.userId?.firstName || ""} ${r.userId?.lastName || ""}`.toLowerCase();
    const email = (r.userId?.email || "").toLowerCase();
    return name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col gap-5">

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: stats.total, bg: "bg-slate-50", color: "text-slate-700" },
          { label: "Approved", value: stats.approved, bg: "bg-emerald-50", color: "text-emerald-600" },
          { label: "Rejected", value: stats.rejected, bg: "bg-red-50", color: "text-red-500" },
          { label: "Total Paid Out", value: `Rs ${Number(stats.totalPaid).toLocaleString()}`, bg: "bg-purple-50", color: "text-[#FF6B00]" },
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
            <FiFileText className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Withdrawal Reports</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <FiSearch className="text-slate-400 text-base flex-shrink-0" />
              <input type="text" placeholder="Search..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="bg-transparent outline-none text-sm text-slate-700 w-32" />
            </div>
            <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="All">All Status</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Pending">Pending</option>
            </select>
            <select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="All">All Methods</option>
              <option value="Easypaisa">Easypaisa</option>
              <option value="JazzCash">JazzCash</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-500 text-sm font-semibold hover:bg-slate-200 transition-all cursor-pointer">
              <FiDownload className="text-base" /> Export
            </button>
          </div>
        </div>

        {/* Table */}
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
                    <td className="px-5 py-4"><Skeleton width={80} height={14} borderRadius={6} /></td>
                    <td className="px-5 py-4"><Skeleton width={80} height={26} borderRadius={20} /></td>
                    <td className="px-5 py-4"><div className="flex flex-col gap-1"><Skeleton width={90} height={12} borderRadius={6} /><Skeleton width={100} height={10} borderRadius={6} /></div></td>
                    <td className="px-5 py-4"><Skeleton width={90} height={12} borderRadius={6} /></td>
                    <td className="px-5 py-4"><Skeleton width={70} height={26} borderRadius={20} /></td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No records found.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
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
  );
};

export default WithdrawalReports;