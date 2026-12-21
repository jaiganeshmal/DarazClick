import React, { useState, useEffect } from "react";
import { FiRotateCcw, FiCheckCircle } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const ManageRefunds = () => {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [confirmItem, setConfirmItem] = useState(null);
  const [acting, setActing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/refunds");
      setItems(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleApprove = async () => {
    setActing(true);
    try {
      await api.patch(`/admin/refunds/${confirmItem._id}/approve`);
      setItems((prev) => prev.map((r) => r._id === confirmItem._id ? { ...r, status: "approved" } : r));
      toast.success("Refund approved. User account has been reset.");
      setConfirmItem(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Approval failed");
    } finally {
      setActing(false);
    }
  };

  const shown = items.filter((r) => filter === "all" || r.status === filter);
  const pendingCount = items.filter((r) => r.status === "pending").length;

  return (
    <>
      {confirmItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-3">
            <h3 className="text-slate-800 font-bold text-lg text-center">Approve Refund?</h3>
            <p className="text-slate-500 text-sm text-center">
              Make sure you have already sent <strong>Rs {confirmItem.amount?.toLocaleString()}</strong> to{" "}
              <strong>{confirmItem.account}</strong> ({confirmItem.payoutMethod}). The user's package, tasks
              and balance will be cleared.
            </p>
            <div className="flex gap-3 mt-2">
              <button onClick={handleApprove} disabled={acting}
                className="flex-1 py-3 rounded-2xl bg-emerald-500 text-white font-bold hover:opacity-90 cursor-pointer disabled:opacity-60">
                {acting ? "..." : "Approve"}
              </button>
              <button onClick={() => setConfirmItem(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-amber-50 rounded-2xl px-5 py-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Pending</p>
            <p className="text-amber-500 text-2xl font-extrabold mt-1">{pendingCount}</p>
          </div>
          <div className="bg-emerald-50 rounded-2xl px-5 py-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Approved</p>
            <p className="text-emerald-600 text-2xl font-extrabold mt-1">{items.length - pendingCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiRotateCcw className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">Refund Requests</h3>
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none cursor-pointer">
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="all">All</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">User</th>
                  <th className="text-left px-5 py-3">Package</th>
                  <th className="text-left px-5 py-3">Refund Amount</th>
                  <th className="text-left px-5 py-3">Send To</th>
                  <th className="text-left px-5 py-3">Date</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(4).fill(0).map((_, i) => (
                    <tr key={i} className="border-t border-slate-50">
                      {Array(7).fill(0).map((_, j) => (
                        <td key={j} className="px-5 py-4"><Skeleton height={14} borderRadius={6} /></td>
                      ))}
                    </tr>
                  ))
                ) : shown.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-slate-400 text-sm">No records found.</td></tr>
                ) : shown.map((r) => (
                  <tr key={r._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-slate-800 font-semibold">{r.userId?.firstName} {r.userId?.lastName}</p>
                      <p className="text-slate-400 text-xs">{r.userId?.email}</p>
                      <p className="text-slate-400 text-xs">{r.userId?.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700 font-semibold">{r.packageName || "—"}</td>
                    <td className="px-5 py-4 text-slate-800 font-bold">Rs {r.amount?.toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.payoutMethod === "Easypaisa" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-500"}`}>
                        {r.payoutMethod}
                      </span>
                      <p className="text-slate-700 text-xs font-medium mt-1">{r.accountTitle}</p>
                      <p className="text-slate-400 text-xs">{r.account}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-400 text-xs">
                      {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${r.status === "pending" ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>
                        {r.status === "pending" ? "pending" : "Refund Approved"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {r.status === "pending" && (
                        <button onClick={() => setConfirmItem(r)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-600 font-semibold text-xs hover:bg-emerald-100 cursor-pointer">
                          <FiCheckCircle /> Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default ManageRefunds;