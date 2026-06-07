// src/pages/admin/PackagePurchases.jsx

import React, { useState, useEffect } from "react";
import { FiGift, FiSearch, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const PKG_COLORS = {
    Starter: "bg-slate-100 text-slate-600",
    Bronze: "bg-orange-100 text-orange-600",
    Silver: "bg-slate-200 text-slate-700",
    Gold: "bg-amber-100 text-amber-600",
    Platinum: "bg-cyan-100 text-cyan-700",
    Diamond: "bg-purple-100 text-purple-700",
};

const PER_PAGE = 5;

const PurchaseHistory = () => {
    const [purchases, setPurchases] = useState([]);
    const [search, setSearch] = useState("");
    const [pkgFilter, setPkg] = useState("All");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [stats, setStats] = useState({ total: 0, revenue: 0, bonusPaid: 0, today: 0 });
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchData = async (p = 1) => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/package-purchases?page=${p}&limit=${PER_PAGE}`);
            console.log("PURCHASES DATA", res.data);
            const d = res.data.data;
            const list = d.purchases || d || [];
            setPurchases(list);
            setTotalPages(d.totalPages || 1);
            setStats({
                total: d.total || list.length,
                revenue: d.revenue || list.reduce((s, p) => s + (p.packageId?.price || 0), 0),
                bonusPaid: d.bonusPaid || list.reduce((s, p) => s + (p.packageId?.welcomeBonus || 0), 0),
                today: d.today || list.filter(p => {
                    const today = new Date().toDateString();
                    return new Date(p.packagePurchasedAt || p.createdAt).toDateString() === today;
                }).length,
            });
            // Unique package names
            const pkgs = [...new Set(list.map(p => p.packageId?.name).filter(Boolean))];
            setPackages(pkgs);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(page); }, [page]);

    // Client-side search + package filter
    const filtered = purchases.filter(p => {
        const name = `${p.firstName || ""} ${p.lastName || ""}`.toLowerCase();
        const email = (p.email || "").toLowerCase();
        const matchSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
        const matchPkg = pkgFilter === "All" || p.packageId?.name === pkgFilter;
        return matchSearch && matchPkg;
    });

    return (
        <div className="flex flex-col gap-5">

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
            )}

            {/* STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: "Total Purchases", value: stats.total, bg: "bg-slate-50", color: "text-slate-700" },
                    { label: "Total Revenue", value: `Rs ${Number(stats.revenue).toLocaleString()}`, bg: "bg-emerald-50", color: "text-emerald-600" },
                    { label: "Bonuses Paid", value: `Rs ${Number(stats.bonusPaid).toLocaleString()}`, bg: "bg-orange-50", color: "text-orange-600" },
                    { label: "Today", value: stats.today, bg: "bg-purple-50", color: "text-purple-600" },
                ].map(s => (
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
                        <FiGift className="text-orange-500 text-lg" />
                        <h3 className="text-slate-800 font-bold text-base">Package Purchases & Bonuses</h3>
                    </div>
                    <div className="flex gap-3">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                            <FiSearch className="text-slate-400 text-base flex-shrink-0" />
                            <input type="text" placeholder="Search user..."
                                value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                                className="bg-transparent outline-none text-sm text-slate-700 w-32" />
                        </div>
                        <select value={pkgFilter} onChange={e => { setPkg(e.target.value); setPage(1); }}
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
                                <th className="text-left px-5 py-3">User</th>
                                <th className="text-left px-5 py-3">Package</th>
                                <th className="text-left px-5 py-3">Price Paid</th>
                                <th className="text-left px-5 py-3">Welcome Bonus</th>
                                <th className="text-left px-5 py-3">Date</th>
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
                                                    <Skeleton width={140} height={10} borderRadius={6} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4"><Skeleton width={90} height={26} borderRadius={20} /></td>
                                        <td className="px-5 py-4"><Skeleton width={80} height={14} borderRadius={6} /></td>
                                        <td className="px-5 py-4"><Skeleton width={100} height={14} borderRadius={6} /></td>
                                        <td className="px-5 py-4"><Skeleton width={120} height={12} borderRadius={6} /></td>
                                    </tr>
                                ))
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">No purchases found.</td></tr>
                            ) : filtered.map((p, i) => (
                                <tr key={p._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                                    <td className="px-5 py-4 text-slate-400 text-xs">{(page - 1) * PER_PAGE + i + 1}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3 ">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                {p.firstName?.[0] || "U"}

                                            </div>
                                            <div>
                                                <p className="text-slate-800 font-semibold">{p.firstName} {p.lastName}</p>
                                                <p className="text-slate-400 text-xs">{p.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${PKG_COLORS[p.packageId?.name] || "bg-slate-100 text-slate-600"}`}>
                                            {p.packageId?.name} · Lv {p.packageId?.level}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-slate-800 font-bold">Rs {p.packageId?.price?.toLocaleString()}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-1.5">
                                            <FiGift className="text-orange-500 text-sm" />
                                            <span className="text-orange-600 font-bold">+Rs {p.packageId?.welcomeBonus?.toLocaleString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-slate-400 text-xs">
                                        {new Date(p.packagePurchasedAt || p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                        {" · "}
                                        {new Date(p.packagePurchasedAt || p.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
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
                                    className={`w-8 h-8 rounded-xl text-xs font-bold cursor-pointer transition-all ${p === page ? "bg-gradient-to-br from-[#FF6B00] to-[#7B2FF7] text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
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

export default PurchaseHistory;