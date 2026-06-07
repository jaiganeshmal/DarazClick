// src/pages/admin/ManageTasks.jsx

import React, { useState, useEffect } from "react";
import { FiList, FiSearch, FiStar, FiPlay, FiPackage } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PER_PAGE = 6;

const TaskBadge = ({ type }) => (
  <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${type === "Rating" ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
    }`}>
    {type === "Rating" ? <FiStar className="text-xs" /> : <FiPlay className="text-xs" />}
    {type}
  </span>
);

const ManageTasks = () => {
  const [allTasks, setAllTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setType] = useState("All");
  const [pkgFilter, setPkg] = useState("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        // Fetch all packages and flatten their tasks
        const res = await api.get("/admin/packages");
        const packages = res.data.data || [];
        const flat = [];
        packages.forEach(pkg => {
          (pkg.tasks || []).forEach(task => {
            flat.push({
              ...task,
              _id: task._id || `${pkg._id}_${task.title}`,
              packageName: pkg.name,
              packageLevel: pkg.level,
              packageId: pkg._id,
              status: pkg.status === "Active" || pkg.status === "active" ? "Active" : "Inactive",
            });
          });
        });
        setAllTasks(flat);
      } catch (err) {
        setError(err.response?.data?.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const packages = [...new Set(allTasks.map(t => t.packageName))];

  const filtered = allTasks.filter((t) => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || t.type === typeFilter;
    const matchPkg = pkgFilter === "All" || t.packageName === pkgFilter;
    return matchSearch && matchType && matchPkg;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="flex flex-col gap-5">

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Tasks", value: allTasks.length, bg: "bg-slate-50", color: "text-slate-700" },
          { label: "Rating Tasks", value: allTasks.filter(t => t.type === "Rating").length, bg: "bg-amber-50", color: "text-amber-500" },
          { label: "Video Tasks", value: allTasks.filter(t => t.type === "Video").length, bg: "bg-blue-50", color: "text-blue-600" },
          { label: "Active", value: allTasks.filter(t => t.status === "Active").length, bg: "bg-emerald-50", color: "text-emerald-600" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
            <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Hint */}
      <div className="bg-purple-50 border border-purple-200 rounded-2xl px-5 py-3 flex items-center gap-3">
        <FiPackage className="text-purple-500 text-lg flex-shrink-0" />
        <p className="text-[#FF6B00] text-sm">
          Tasks are managed inside <strong>Packages</strong>. To add or edit tasks, go to{" "}
          <strong>Manage Packages</strong> page.
        </p>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FiList className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">All Tasks</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <FiSearch className="text-slate-400 text-base flex-shrink-0" />
              <input type="text" placeholder="Search task..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="bg-transparent outline-none text-sm text-slate-700 w-32" />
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                <th className="text-left px-5 py-3">#</th>
                <th className="text-left px-5 py-3">Task</th>
                <th className="text-left px-5 py-3">Type</th>
                <th className="text-left px-5 py-3">Package</th>
                <th className="text-left px-5 py-3">Level</th>
                <th className="text-left px-5 py-3">Earning</th>
                <th className="text-left px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(6).fill(0).map((_, i) => (
                  <tr key={i} className="border-t border-slate-50">
                    <td className="px-5 py-4"><Skeleton width={16} height={12} borderRadius={4} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton width={40} height={40} borderRadius={12} />
                        <Skeleton width={130} height={12} borderRadius={6} />
                      </div>
                    </td>
                    <td className="px-5 py-4"><Skeleton width={65} height={26} borderRadius={20} /></td>
                    <td className="px-5 py-4"><Skeleton width={80} height={26} borderRadius={20} /></td>
                    <td className="px-5 py-4"><Skeleton width={50} height={26} borderRadius={20} /></td>
                    <td className="px-5 py-4"><Skeleton width={60} height={12} borderRadius={6} /></td>
                    <td className="px-5 py-4"><Skeleton width={60} height={26} borderRadius={20} /></td>
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No tasks found.</td></tr>
              ) : paginated.map((task, i) => (
                <tr key={task._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {task.type === "Rating" ? (
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                          {task.productImage
                            ? <img src={task.productImage} alt="" loading="lazy" className="w-full h-full object-cover" />
                            : <FiStar className="m-auto mt-2.5 text-amber-400 text-xl" />
                          }
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <FiPlay className="text-blue-500 text-xl" />
                        </div>
                      )}
                      <span className="text-slate-800 font-semibold">{task.title}</span>
                    </div>
                  </td>

                  <td className="px-5 py-4"><TaskBadge type={task.type} /></td>

                  <td className="px-5 py-4">
                    <span className="bg-purple-100 text-[#FF6B00] text-xs font-bold px-2.5 py-1 rounded-full">
                      {task.packageName}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="bg-indigo-100 text-indigo-600 text-xs font-bold px-2.5 py-1 rounded-full">
                      Lv {task.packageLevel}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-emerald-600 font-bold">Rs {task.earning}</td>

                  <td className="px-5 py-4">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${task.status === "Active" ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"
                      }`}>{task.status}</span>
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
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer">‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold cursor-pointer transition-all ${p === page ? "bg-gradient-to-br from-rose-500 to-purple-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer">›</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageTasks;