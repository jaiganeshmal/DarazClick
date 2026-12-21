import React, { useState, useEffect, useRef } from "react";
import { FiAward, FiUpload, FiTrash2, FiX } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const ManageCertifications = () => {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const inputRef = useRef();

  const fetchCerts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/certifications");
      setCerts(res.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCerts(); }, []);

  const pick = (f) => {
    if (!f || !f.type.startsWith("image/")) return toast.error("Please select an image file.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!file) return toast.error("Please select a certificate image.");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("image", file);
      const res = await  api.post("/admin/certifications", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setCerts((prev) => [res.data.data, ...prev]);
      setTitle(""); setFile(null); setPreview("");
      toast.success("Certificate uploaded!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/certifications/${id}`);
      setCerts((prev) => prev.filter((c) => c._id !== id));
      setDeleteId(null);
      toast.success("Certificate deleted!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <>
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
            <h3 className="text-slate-800 font-bold text-lg text-center">Delete Certificate?</h3>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-bold hover:opacity-90 cursor-pointer">Delete</button>
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {/* Upload card */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
            <FiAward className="text-orange-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base">Upload Certificate</h3>
          </div>
          <div className="px-5 py-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide">Title (optional)</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Company Registration Certificate"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
            </div>

            {preview ? (
              <div className="relative w-40 h-40 rounded-2xl overflow-hidden border-2 border-orange-200">
                <img src={preview} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => { setFile(null); setPreview(""); }}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer">
                  <FiX className="text-xs" />
                </button>
              </div>
            ) : (
              <div onClick={() => inputRef.current.click()}
                className="w-full border-2 border-dashed border-slate-200 hover:border-orange-400 bg-slate-50 hover:bg-orange-50 rounded-2xl flex flex-col items-center justify-center gap-1.5 py-8 cursor-pointer transition-all">
                <FiUpload className="text-slate-400 text-2xl" />
                <p className="text-slate-500 text-xs font-semibold">Click to select certificate image</p>
              </div>
            )}
            <input ref={inputRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => pick(e.target.files[0])} />

            <button onClick={handleUpload} disabled={saving}
              className="flex items-center justify-center gap-2 w-full sm:w-fit px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60">
              <FiUpload /> {saving ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} height={200} borderRadius={16} />)
          ) : certs.length === 0 ? (
            <p className="text-slate-400 text-sm col-span-full text-center py-10">No certificates yet.</p>
          ) : certs.map((c) => (
            <div key={c._id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <img src={c.image} alt={c.title} loading="lazy" className="w-full h-36 object-cover" />
              <div className="px-3 py-3 flex items-center justify-between gap-2">
                <p className="text-slate-700 text-xs font-semibold truncate">{c.title || "Certificate"}</p>
                <button onClick={() => setDeleteId(c._id)}
                  className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 cursor-pointer flex-shrink-0">
                  <FiTrash2 className="text-sm" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ManageCertifications;