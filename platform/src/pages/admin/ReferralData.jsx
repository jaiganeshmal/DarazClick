import React, { useState, useEffect } from "react";
import { FiLink, FiSearch, FiUsers, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import api from "../../services/api";
import toast from "react-hot-toast";

const PER_PAGE = 10;

const TOP_COLORS = [
  "from-amber-400 to-orange-500",
  "from-rose-400 to-purple-500",
  "from-indigo-400 to-blue-500",
];

const LEVEL_LABELS = { 1: "Direct", 2: "2nd Level", 3: "3rd Level" };

const LEVEL_STYLES = {
  1: "bg-emerald-100 text-emerald-600",
  2: "bg-indigo-100 text-indigo-600",
  3: "bg-amber-100 text-amber-600",
};

const ReferralData = () => {
  const [referrals, setReferrals] = useState([]);
  const [topReferrers, setTopReferrers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ totalCount: 0, level1Commission: 0, level2Commission: 0, level3Commission: 0, totalCommission: 0 })
  const [loading, setLoading] = useState(true);

  const fetchData = async (p = 1, f = "All") => {
    setLoading(true);
    try {
      const levelQ = f !== "All" ? `&level=${f}` : "";
      const res = await api.get(`/admin/referrals?page=${p}&limit=${PER_PAGE}${levelQ}`);
      const d = res.data.data;
      setReferrals(d.referrals || []);
      setTotalPages(d.totalPages || 1);
      setStats(d.stats);
      setTopReferrers(d.topReferrers || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(page, filter); }, [page, filter]);

  // Client-side search (current page)
  const filtered = referrals.filter(r => {
    const q = search.toLowerCase();
    const referrer = `${r.referrerId?.firstName || ""} ${r.referrerId?.lastName || ""}`.toLowerCase();
    const referred = `${r.referredId?.firstName || ""} ${r.referredId?.lastName || ""}`.toLowerCase();
    const email = (r.referrerId?.email || "").toLowerCase();
    return referrer.includes(q) || referred.includes(q) || email.includes(q);
  });

  return (
    <div className="flex flex-col gap-5">

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Records", value: stats.totalCount, bg: "bg-slate-50", color: "text-slate-700" },
          { label: "Direct", value: `Rs ${Number(stats.level1Commission).toLocaleString()}`, bg: "bg-emerald-50", color: "text-emerald-600" },
          { label: "2nd Level", value: `Rs ${Number(stats.level2Commission).toLocaleString()}`, bg: "bg-indigo-50", color: "text-indigo-600" },
          { label: "3rd Level", value: `Rs ${Number(stats.level3Commission).toLocaleString()}`, bg: "bg-amber-50", color: "text-amber-600" },
          { label: "Total Commission", value: `Rs ${Number(stats.totalCommission).toLocaleString()}`, bg: "bg-purple-50", color: "text-[#FF6B00]" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
            <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* TOP REFERRERS */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <FiUsers className="text-rose-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Top Referrers</h3>
        </div>
        <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {loading ? (
            <p className="text-slate-400 text-sm col-span-3">Loading...</p>
          ) : topReferrers.length === 0 ? (
            <p className="text-slate-400 text-sm col-span-3">No commissions paid yet</p>
          ) : topReferrers.map((u, i) => (
            <div key={u._id} className="flex items-center gap-4 bg-slate-50 rounded-2xl px-4 py-4">
              <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${TOP_COLORS[i]} flex items-center justify-center text-white font-extrabold text-lg flex-shrink-0`}>
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-slate-800 font-bold text-sm truncate">{u.firstName} {u.lastName}</p>
                <p className="text-slate-400 text-xs truncate">{u.email}</p>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[#FF6B00] font-bold text-sm">Rs {Number(u.commission).toLocaleString()}</span>
                <span className="text-slate-400 text-xs">{u.count} payouts</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FiLink className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Referral Commissions</h3>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <FiSearch className="text-slate-400 text-base flex-shrink-0" />
              <input type="text" placeholder="Search..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent outline-none text-sm text-slate-700 w-32" />
            </div>
            <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="All">All Levels</option>
              <option value="1">Direct</option>
              <option value="2">2nd Level</option>
              <option value="3">3rd Level</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-5 py-3">#</th>
                <th className="text-left px-5 py-3">Received By</th>
                <th className="text-left px-5 py-3">Package Bought By</th>
                <th className="text-left px-5 py-3">Package</th>
                <th className="text-left px-5 py-3">Level</th>
                <th className="text-left px-5 py-3">Commission</th>
                <th className="text-left px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No referral commissions found.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>
                  <td className="px-5 py-4">
                    <p className="text-slate-800 font-semibold">{r.referrerId?.firstName} {r.referrerId?.lastName}</p>
                    <p className="text-slate-400 text-xs">{r.referrerId?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-700 font-medium">{r.referredId?.firstName} {r.referredId?.lastName}</p>
                    <p className="text-slate-400 text-xs">{r.referredId?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-700 font-medium">{r.packageName}</p>
                    <p className="text-slate-400 text-xs">Rs {Number(r.packagePrice).toLocaleString()}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${LEVEL_STYLES[r.level] || "bg-slate-100 text-slate-500"}`}>
                      {LEVEL_LABELS[r.level]} · {r.percent}%
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#FF6B00] font-bold">Rs {Number(r.commission).toLocaleString()}</td>
                  <td className="px-5 py-4 text-slate-400">
                    {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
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
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${p === page ? "bg-gradient-to-br from-rose-500 to-purple-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>{p}</button>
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

export default ReferralData;