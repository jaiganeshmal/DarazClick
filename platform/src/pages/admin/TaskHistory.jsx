// src/pages/admin/TaskHistory.jsx

import React, { useState, useEffect } from "react";
import {
  FiClock, FiSearch, FiStar, FiPlay,
  FiChevronLeft, FiChevronRight,
} from "react-icons/fi";
import api from "../../services/api";

const PER_PAGE = 7;

const StarDisplay = ({ stars }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map((s) => (
      <FiStar key={s} className={`text-sm ${s <= stars ? "text-amber-400 fill-amber-400" : "text-slate-200"}`}
        style={{ fill: s <= stars ? "#fbbf24" : "none" }} />
    ))}
  </div>
);

const TaskHistory = () => {
  const [history, setHistory]   = useState([]);
  const [search, setSearch]     = useState("");
  const [typeFilter, setType]   = useState("All");
  const [pkgFilter, setPkg]     = useState("All");
  const [page, setPage]         = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats]       = useState({ total: 0, rating: 0, video: 0, totalEarned: 0 });
  const [packages, setPackages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");

  const fetchData = async (p = 1, type = "All") => {
    setLoading(true);
    try {
      const typeQ = type !== "All" ? `&type=${type}` : "";
      const res = await api.get(`/admin/task-history?page=${p}&limit=${PER_PAGE}${typeQ}`);
      const d = res.data.data;

      // ✅ FIX: Array.isArray check — history.filter crash nahi hoga
      const rawTasks = d?.tasks ?? d;
      const tasks = Array.isArray(rawTasks) ? rawTasks : [];

      setHistory(tasks);
      setTotalPages(d?.totalPages || 1);
      setStats({
        total:       d?.total       || tasks.length,
        rating:      d?.ratingTasks || tasks.filter(t => t.taskType === "Rating").length,
        video:       d?.videoTasks  || tasks.filter(t => t.taskType === "Video").length,
        totalEarned: d?.totalEarned || tasks.reduce((s, t) => s + (t.earning || 0), 0),
      });

      // Extract unique package names
      const pkgs = [...new Set(tasks.map(t => t.packageId?.name).filter(Boolean))];
      setPackages(pkgs);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(page, typeFilter); }, [page, typeFilter]);

  // Client-side search + package filter
  const filtered = history.filter(t => {
    const name  = `${t.userId?.firstName || ""} ${t.userId?.lastName || ""}`.toLowerCase();
    const email = (t.userId?.email || "").toLowerCase();
    const title = (t.taskTitle || "").toLowerCase();
    const matchSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase()) || title.includes(search.toLowerCase());
    const matchPkg = pkgFilter === "All" || t.packageId?.name === pkgFilter;
    return matchSearch && matchPkg;
  });

  const totalEarning = filtered.reduce((s, t) => s + (t.earning || 0), 0);

  return (
    <div className="flex flex-col gap-5">

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Completions", value: stats.total,             bg: "bg-slate-50",   color: "text-slate-700"   },
          { label: "Rating Tasks",      value: stats.rating,            bg: "bg-amber-50",   color: "text-amber-500"   },
          { label: "Video Tasks",       value: stats.video,             bg: "bg-blue-50",    color: "text-blue-600"    },
          { label: "Total Earned",      value: `Rs ${stats.totalEarned}`, bg: "bg-emerald-50", color: "text-emerald-600" },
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
            <FiClock className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Task Completion History</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <FiSearch className="text-slate-400 text-base flex-shrink-0" />
              <input type="text" placeholder="Search user or task..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="bg-transparent outline-none text-sm text-slate-700 w-36" />
            </div>
            <select value={typeFilter} onChange={(e) => { setType(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="All">All Types</option>
              <option value="Rating">Rating</option>
              <option value="Video">Video</option>
            </select>
            <select value={pkgFilter} onChange={(e) => { setPkg(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="All">All Packages</option>
              {packages.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Filter result bar */}
        {(search || typeFilter !== "All" || pkgFilter !== "All") && (
          <div className="px-5 py-2 bg-purple-50 border-b border-purple-100 flex items-center justify-between">
            <p className="text-[#FF6B00] text-xs font-semibold">{filtered.length} results found</p>
            <p className="text-[#FF6B00] text-xs font-bold">Total: Rs {totalEarning}</p>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-5 py-3">#</th>
                <th className="text-left px-5 py-3">User</th>
                <th className="text-left px-5 py-3">Task</th>
                <th className="text-left px-5 py-3">Type</th>
                <th className="text-left px-5 py-3">Package</th>
                <th className="text-left px-5 py-3">Stars</th>
                <th className="text-left px-5 py-3">Earning</th>
                <th className="text-left px-5 py-3">Completed At</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">No records found.</td></tr>
              ) : filtered.map((t, i) => (
                <tr key={t._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-4 text-slate-400 text-xs">{(page-1)*PER_PAGE+i+1}</td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                        {t.userId?.firstName?.[0] || "U"}
                      </div>
                      <div>
                        <p className="text-slate-800 font-semibold text-sm">{t.userId?.firstName} {t.userId?.lastName}</p>
                        <p className="text-slate-400 text-xs">{t.userId?.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${
                        t.taskType === "Rating"
                          ? "bg-gradient-to-br from-amber-400 to-orange-500"
                          : "bg-gradient-to-br from-blue-400 to-blue-600"
                      }`}>
                        {t.taskType === "Rating" ? <FiStar className="text-sm" /> : <FiPlay className="text-sm" />}
                      </div>
                      <span className="text-slate-700 font-medium text-sm">{t.taskTitle}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      t.taskType === "Rating" ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                    }`}>{t.taskType}</span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2.5 py-1 rounded-full">
                      {t.packageId?.name || "—"}
                    </span>
                  </td>

                  <td className="px-5 py-4"><StarDisplay stars={t.stars || 0} /></td>

                  <td className="px-5 py-4 text-emerald-600 font-bold">+Rs {t.earning}</td>

                  <td className="px-5 py-4 text-slate-400 text-xs whitespace-nowrap">
                    {new Date(t.completedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    {" · "}
                    {new Date(t.completedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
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
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer">
                <FiChevronLeft />
              </button>
              {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                <button key={p} onClick={()=>setPage(p)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    p===page ? "bg-gradient-to-br from-rose-500 to-purple-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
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

export default TaskHistory;