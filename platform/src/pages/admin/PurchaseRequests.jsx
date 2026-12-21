import React, { useState, useEffect } from "react";
import {
  FiPackage, FiSearch, FiCheckCircle, FiXCircle,
  FiEye, FiChevronLeft, FiChevronRight, FiImage,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const PER_PAGE = 10;

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-600",
  approved: "bg-emerald-100 text-emerald-600",
  rejected: "bg-red-100 text-red-500",
};

// ─── Detail Modal ─────────────────────────────────────────────
const DetailModal = ({ req, onClose, onApprove, onReject, loading }) => {
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  if (!req) return null;

  const isPending = req.status === "pending";

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5">
          <h3 className="text-white font-bold text-lg">Purchase Request Details</h3>
          <p className="text-white/70 text-sm mt-1">
            {req.userId?.firstName} {req.userId?.lastName} — {req.userId?.email}
          </p>
        </div>

        {/* Details */}
        <div className="px-6 py-5 flex flex-col gap-1">
          {[
            ["Package", req.packageId?.name],
            ["Level", `Level ${req.packageId?.level}`],
            ["Amount", `Rs ${req.amount?.toLocaleString()}`],
            ["Welcome Bonus", `Rs ${req.packageId?.welcomeBonus?.toLocaleString()}`],
            ["Payment Method", req.paymentMethod],
            ["Their Account", req.paymentAccount],
            ["Transaction ID", req.transactionId || "—"],
            ["Phone", req.userId?.phone],
            ["Date", new Date(req.createdAt).toLocaleDateString("en-US", {
              month: "short", day: "numeric", year: "numeric",
            })],
            ["Status", req.status],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between py-2.5 border-b border-slate-50">
              <span className="text-slate-400 text-sm">{label}</span>
              <span className={`font-semibold text-sm ${label === "Status"
                ? (STATUS_STYLES[val] || "bg-slate-100 text-slate-500")
                  .split(" ").find(c => c.startsWith("text-"))
                : "text-slate-800"
                }`}>
                {val}
              </span>
            </div>
          ))}
        </div>

        {/* Screenshot */}
        {req.paymentProof ? (
          <div className="px-6 pb-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide mb-2">
              Payment Screenshot
            </p>
            <a href={req.paymentProof} target="_blank" rel="noreferrer">
              <img
                src={req.paymentProof}
                alt="Payment proof"
                loading="lazy"
                className="w-full rounded-2xl border border-slate-200 object-cover cursor-pointer hover:opacity-90 transition-all"
                style={{ maxHeight: "180px" }}
              />
              <p className="text-blue-500 text-xs mt-1 text-center font-medium">
                Tap to open full size ↗
              </p>
            </a>
          </div>
        ) : (
          <div className="px-6 pb-4">
            <div className="flex items-center gap-2 bg-slate-50 rounded-2xl px-4 py-3">
              <FiImage className="text-slate-300 text-lg" />
              <p className="text-slate-400 text-sm">No screenshot uploaded</p>
            </div>
          </div>
        )}

        {/* Reject note box */}
        {showRejectBox && (
          <div className="px-6 pb-3">
            <textarea
              placeholder="Reason for rejection (optional)..."
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              rows={2}
              className="w-full border-2 border-red-200 rounded-2xl px-4 py-2.5 text-sm text-slate-700 outline-none resize-none focus:border-red-400 transition-all"
            />
          </div>
        )}

        {/* Action Buttons */}
        {isPending && (
          <div className="px-6 pb-4 flex gap-3">
            <button
              onClick={() => { onApprove(req._id); onClose(); }}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
            >
              <FiCheckCircle /> {loading ? "..." : "Approve"}
            </button>
            {!showRejectBox ? (
              <button
                onClick={() => setShowRejectBox(true)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-red-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              >
                <FiXCircle /> Reject
              </button>
            ) : (
              <button
                onClick={() => { onReject(req._id, rejectNote); onClose(); }}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-red-500 text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
              >
                <FiXCircle /> {loading ? "..." : "Confirm Reject"}
              </button>
            )}
          </div>
        )}

        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────
const PurchaseRequests = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Pending");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async (currentFilter = "All") => {
    setLoading(true);
    try {
      const status = currentFilter !== "All" ? currentFilter.toLowerCase() : "";
      const res = await api.get("/package-requests/admin/all", {
        params: status ? { status } : {},
      });
      const data = res.data.data || [];
      setItems(data);
      setTotalPages(Math.ceil(data.length / PER_PAGE) || 1);

      // Compute stats from all requests
      const allRes = await api.get("/package-requests/admin/all");
      const all = allRes.data.data || [];
      setStats({
        total: all.length,
        pending: all.filter(r => r.status === "pending").length,
        approved: all.filter(r => r.status === "approved").length,
        rejected: all.filter(r => r.status === "rejected").length,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(filter);
    setPage(1);
  }, [filter]);

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await api.patch(`/package-requests/admin/${id}/approve`);
      setItems(prev =>
        filter === "Pending"
          ? prev.filter(r => r._id !== id)
          : prev.map(r => r._id === id ? { ...r, status: "approved" } : r)
      );
      setStats(prev => ({ ...prev, pending: prev.pending - 1, approved: prev.approved + 1 }));
      toast.success("Package request approved!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Approval failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id, adminNote = "") => {
    setActionLoading(true);
    try {
      await api.patch(`/package-requests/admin/${id}/reject`, { adminNote });
      setItems(prev =>
        filter === "Pending"
          ? prev.filter(r => r._id !== id)
          : prev.map(r => r._id === id ? { ...r, status: "rejected", adminNote } : r)
      );
      setStats(prev => ({ ...prev, pending: prev.pending - 1, rejected: prev.rejected + 1 }));
      toast.success("Package request rejected.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Rejection failed");
    } finally {
      setActionLoading(false);
    }
  };

  // Client-side search
  const filtered = items.filter(r => {
    const name = `${r.userId?.firstName || ""} ${r.userId?.lastName || ""}`.toLowerCase();
    const email = (r.userId?.email || "").toLowerCase();
    const pkg = (r.packageId?.name || "").toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q) || pkg.includes(q);
  });

  // Client-side pagination
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const computedTotalPages = Math.ceil(filtered.length / PER_PAGE) || 1;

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

          {/* Table Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiPackage className="text-orange-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">Package Purchase Requests</h3>
            </div>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <FiSearch className="text-slate-400 text-base flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search user or package..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="bg-transparent outline-none text-sm text-slate-700 w-40"
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="All">All</option>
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
                  <th className="text-left px-5 py-3">Amount</th>
                  <th className="text-left px-5 py-3">Payment</th>
                  <th className="text-left px-5 py-3">Screenshot</th>
                  <th className="text-left px-5 py-3">Date</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(6).fill(0).map((_, i) => (
                    <tr key={i} className="border-t border-slate-50">
                      <td className="px-5 py-4"><Skeleton width={16} height={12} borderRadius={4} /></td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Skeleton width={36} height={36} borderRadius={50} />
                          <div className="flex flex-col gap-1">
                            <Skeleton width={110} height={12} borderRadius={6} />
                            <Skeleton width={140} height={10} borderRadius={6} />
                            <Skeleton width={90} height={10} borderRadius={6} />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4"><div className="flex flex-col gap-1"><Skeleton width={80} height={12} borderRadius={6} /><Skeleton width={50} height={10} borderRadius={6} /></div></td>
                      <td className="px-5 py-4"><Skeleton width={70} height={14} borderRadius={6} /></td>
                      <td className="px-5 py-4"><div className="flex flex-col gap-1"><Skeleton width={80} height={24} borderRadius={20} /><Skeleton width={90} height={10} borderRadius={6} /></div></td>
                      <td className="px-5 py-4"><Skeleton width={40} height={14} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={80} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-4"><Skeleton width={60} height={24} borderRadius={20} /></td>
                      <td className="px-5 py-4"><div className="flex gap-2">{Array(3).fill(0).map((_, j) => <Skeleton key={j} width={32} height={32} borderRadius={12} />)}</div></td>
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                      No records found.
                    </td>
                  </tr>
                ) : paginated.map((r, i) => (
                  <tr key={r._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">

                    {/* # */}
                    <td className="px-5 py-4 text-slate-400 text-xs">
                      {(page - 1) * PER_PAGE + i + 1}
                    </td>

                    {/* User */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {r.userId?.firstName?.[0] || "U"}
                        </div>
                        <div>
                          <p className="text-slate-800 font-semibold">
                            {r.userId?.firstName} {r.userId?.lastName}
                          </p>
                          <p className="text-slate-400 text-xs">{r.userId?.email}</p>
                          <p className="text-slate-400 text-xs">{r.userId?.phone}</p>
                        </div>
                      </div>
                    </td>

                    {/* Package */}
                    <td className="px-5 py-4">
                      <p className="text-slate-800 font-semibold">{r.packageId?.name}</p>
                      <p className="text-slate-400 text-xs">Level {r.packageId?.level}</p>
                    </td>

                    {/* Amount */}
                    <td className="px-5 py-4 text-slate-800 font-bold">
                      Rs {r.amount?.toLocaleString()}
                    </td>

                    {/* Payment Method + Account */}
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.paymentMethod === "Easypaisa"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-500"
                        }`}>
                        {r.paymentMethod}
                      </span>
                      <p className="text-slate-400 text-xs mt-1">{r.paymentAccount}</p>
                    </td>

                    {/* Screenshot */}
                    <td className="px-5 py-4">
                      {r.paymentProof ? (
                        <a href={r.paymentProof} target="_blank" rel="noreferrer">
                          <img
                            src={r.paymentProof}
                            alt="Payment proof"
                            loading="lazy"
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 hover:scale-110 hover:shadow-md transition-all cursor-pointer"
                          />
                        </a>
                      ) : (
                        <span className="text-slate-300 text-xs">None</span>
                      )}
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-slate-400 text-xs">
                      {new Date(r.createdAt).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES[r.status] || "bg-slate-100 text-slate-500"
                        }`}>
                        {r.status}
                      </span>
                      {r.adminNote && r.status === "rejected" && (
                        <p className="text-red-400 text-xs mt-1 max-w-[100px] truncate" title={r.adminNote}>
                          {r.adminNote}
                        </p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelected(r)}
                          className="w-8 h-8 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer"
                          title="View Details"
                        >
                          <FiEye className="text-base" />
                        </button>
                        {r.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(r._id)}
                              disabled={actionLoading}
                              className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center hover:bg-emerald-100 transition-all cursor-pointer disabled:opacity-50"
                              title="Approve"
                            >
                              <FiCheckCircle className="text-base" />
                            </button>
                            <button
                              onClick={() => setSelected(r)}
                              disabled={actionLoading}
                              className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer disabled:opacity-50"
                              title="Reject"
                            >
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

          {/* Pagination */}
          {computedTotalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
              <p className="text-slate-400 text-xs">
                Page {page} of {computedTotalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <FiChevronLeft />
                </button>
                {Array.from({ length: computedTotalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${p === page
                      ? "bg-gradient-to-br from-[#FF6B00] to-[#7B2FF7] text-white"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(computedTotalPages, p + 1))}
                  disabled={page === computedTotalPages}
                  className="w-8 h-8 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                >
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

export default PurchaseRequests;