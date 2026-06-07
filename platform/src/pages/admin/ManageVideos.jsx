// src/pages/admin/ManageVideos.jsx

import React, { useState, useRef, useEffect } from "react";
import { FiVideo, FiPlus, FiTrash2, FiX, FiCheckCircle, FiPlay, FiEye, FiUpload, FiCalendar } from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// ─── Generate thumbnail ───────────────────────────────────────
const generateThumb = (fileUrl) =>
  new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = fileUrl;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.currentTime = 1;
    video.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 160; canvas.height = 90;
      canvas.getContext("2d").drawImage(video, 0, 0, 160, 90);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    video.onerror = () => resolve(null);
  });

// ─── Thumbnail cell ───────────────────────────────────────────
const ThumbCell = ({ video, onPlay }) => (
  <div className="relative w-20 h-12 rounded-xl overflow-hidden cursor-pointer group flex-shrink-0 bg-black"
    onClick={() => onPlay(video)}>
    {video.videoUrl || video.videoFile ? (
      <video src={video.videoUrl || video.videoFile} className="w-full h-full object-cover" muted preload="metadata"
        onLoadedMetadata={(e) => { e.target.currentTime = 1; }} />
    ) : (
      <div className="w-full h-full bg-gradient-to-br from-rose-400 to-purple-500 flex items-center justify-center">
        <FiPlay className="text-white text-base" />
      </div>
    )}
    <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
      <FiPlay className="text-white text-base" />
    </div>
  </div>
);

// ─── Add Video Modal ──────────────────────────────────────────
const VideoModal = ({ onClose, onSave, saving }) => {
  // ✅ day field added
  const [form, setForm]       = useState({ title: "", earning: "", status: "active", level: 0, day: 1 });
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pickFile = (f) => {
    if (!f || !f.type.startsWith("video/")) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onDrop = (e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files[0]); };

  const handleSave = async () => {
    if (!form.title || !file || !form.earning) return;
    if (!form.day || Number(form.day) < 1) return alert("Please enter a valid Day number.");
    const thumbUrl = preview ? await generateThumb(preview) : null;
    onSave({ ...form, file, fileName: file.name, fileUrl: preview, thumbUrl });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">Upload New Video</h3>
          <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          {/* Video Upload */}
          <div>
            <label className="text-slate-600 text-sm font-semibold mb-1.5 block">Video File</label>
            {!preview ? (
              <div onClick={() => inputRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                className={`w-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 py-8 cursor-pointer transition-all ${
                  dragOver ? "border-orange-400 bg-orange-50" : "border-slate-200 bg-slate-50 hover:border-orange-300 hover:bg-orange-50/50"
                }`}>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center">
                  <FiUpload className="text-white text-xl" />
                </div>
                <p className="text-slate-600 font-semibold text-sm">Click or drag video here</p>
                <p className="text-slate-400 text-xs">MP4, MOV, AVI — max 100MB</p>
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
                <video src={preview} controls className="w-full h-full object-contain" />
                <button onClick={() => { setFile(null); setPreview(null); }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer">
                  <FiX className="text-sm" />
                </button>
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">{file?.name}</div>
              </div>
            )}
            <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={(e) => pickFile(e.target.files[0])} />
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-slate-600 text-sm font-semibold">Video Title</label>
            <input name="title" value={form.title} onChange={handle} placeholder="Enter video title"
              className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
          </div>

          {/* ✅ Earning, Level, Day, Status — 2x2 grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-600 text-sm font-semibold">Earning (Rs)</label>
              <input name="earning" type="number" value={form.earning} onChange={handle} placeholder="0"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-600 text-sm font-semibold">Level</label>
              <select name="level" value={form.level} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                {[0,1,2,3,4,5].map(l => <option key={l} value={l}>Level {l}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-600 text-sm font-semibold flex items-center gap-1">
                <FiCalendar className="text-orange-400 text-xs" /> Day #
              </label>
              <input name="day" type="number" min="1" value={form.day} onChange={handle} placeholder="1"
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-slate-600 text-sm font-semibold">Status</label>
              <select name="status" value={form.status} onChange={handle}
                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={handleSave} disabled={!form.title || !file || !form.earning || saving}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold transition-all ${
              form.title && file && form.earning && !saving
                ? "bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white hover:opacity-90 active:scale-95 cursor-pointer"
                : "bg-slate-100 text-slate-300 cursor-not-allowed"
            }`}>
            <FiCheckCircle /> {saving ? "Uploading..." : "Upload Video"}
          </button>
          <button onClick={onClose} className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main ManageVideos ────────────────────────────────────────
const ManageVideos = () => {
  const [videos, setVideos]     = useState([]);
  const [showModal, setModal]   = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [playVideo, setPlayVideo] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError]       = useState("");

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/videos");
      setVideos(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVideos(); }, []);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("title",     String(form.title).trim());
      formData.append("earning",   String(Number(form.earning)));
      formData.append("level",     String(Number(form.level)));
      formData.append("day",       String(Number(form.day) || 1)); // ✅ day send
      formData.append("status",    form.status.toLowerCase());
      formData.append("videoFile", form.file);

      const res = await api.post("/admin/videos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setVideos(prev => [res.data.data, ...prev]);
      setModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/admin/videos/${id}`);
      setVideos(prev => prev.filter(v => v._id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {showModal && <VideoModal onClose={() => setModal(false)} onSave={handleSave} saving={saving} />}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
              <FiTrash2 className="text-red-500 text-2xl" />
            </div>
            <h3 className="text-slate-800 font-bold text-lg text-center">Delete Video?</h3>
            <p className="text-slate-400 text-sm text-center">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteId)} disabled={deleting}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-bold hover:opacity-90 cursor-pointer disabled:opacity-60">
                {deleting ? "Deleting..." : "Delete"}
              </button>
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Preview */}
      {playVideo && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center px-4" onClick={() => setPlayVideo(null)}>
          <div className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-white font-semibold">{playVideo.title}</p>
              <button onClick={() => setPlayVideo(null)} className="text-white/70 hover:text-white cursor-pointer">
                <FiX className="text-xl" />
              </button>
            </div>
            {playVideo.videoUrl || playVideo.fileUrl || playVideo.videoFile ? (
              <video src={playVideo.videoUrl || playVideo.fileUrl || playVideo.videoFile} controls autoPlay className="w-full rounded-2xl" />
            ) : (
              <div className="bg-slate-800 rounded-2xl aspect-video flex flex-col items-center justify-center gap-3">
                <FiVideo className="text-slate-500 text-4xl" />
                <p className="text-slate-500 text-xs">Preview not available</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Videos", value: videos.length,                                                   bg: "bg-slate-50",   color: "text-slate-700"   },
            { label: "Active",       value: videos.filter(v => v.status?.toLowerCase() === "active").length,  bg: "bg-emerald-50", color: "text-emerald-600" },
            { label: "Inactive",     value: videos.filter(v => v.status?.toLowerCase() === "inactive").length,bg: "bg-red-50",     color: "text-red-500"     },
            { label: "Total Views",  value: videos.reduce((s, v) => s + (v.views || 0), 0),                  bg: "bg-blue-50",    color: "text-blue-600"    },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
              <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FiVideo className="text-rose-500 text-lg" />
              <h3 className="text-slate-800 font-bold text-base">All Videos</h3>
            </div>
            <button onClick={() => setModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
              <FiPlus /> Upload Video
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wide">
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">Preview</th>
                  <th className="text-left px-5 py-3">Title</th>
                  <th className="text-left px-5 py-3">Earning</th>
                  <th className="text-left px-5 py-3">Level</th>
                  <th className="text-left px-5 py-3">Day</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Added</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="border-t border-slate-50">
                      <td className="px-5 py-3"><Skeleton width={16} height={12} borderRadius={4} /></td>
                      <td className="px-5 py-3"><Skeleton width={80} height={48} borderRadius={12} /></td>
                      <td className="px-5 py-3"><Skeleton width={130} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-3"><Skeleton width={60} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-3"><Skeleton width={50} height={26} borderRadius={20} /></td>
                      <td className="px-5 py-3"><Skeleton width={40} height={26} borderRadius={20} /></td>
                      <td className="px-5 py-3"><Skeleton width={60} height={26} borderRadius={20} /></td>
                      <td className="px-5 py-3"><Skeleton width={80} height={12} borderRadius={6} /></td>
                      <td className="px-5 py-3"><div className="flex gap-2"><Skeleton width={32} height={32} borderRadius={12} /><Skeleton width={32} height={32} borderRadius={12} /></div></td>
                    </tr>
                  ))
                ) : videos.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-12 text-slate-400 text-sm">No videos uploaded yet.</td></tr>
                ) : videos.map((v, i) => (
                  <tr key={v._id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3 text-slate-400 text-xs">{i + 1}</td>
                    <td className="px-5 py-3"><ThumbCell video={v} onPlay={setPlayVideo} /></td>
                    <td className="px-5 py-3">
                      <p className="text-slate-800 font-semibold">{v.title}</p>
                    </td>
                    <td className="px-5 py-3 text-emerald-600 font-bold">Rs {v.earning || 0}</td>
                    <td className="px-5 py-3">
                      <span className="bg-purple-100 text-[#7B2FF7] text-xs font-bold px-2.5 py-1 rounded-full">
                        Lv {v.level ?? 0}
                      </span>
                    </td>
                    {/* ✅ Day column */}
                    <td className="px-5 py-3">
                      <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2.5 py-1 rounded-full">
                        Day {v.day || 1}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        v.status?.toLowerCase() === "active"
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-red-100 text-red-500"
                      }`}>{v.status}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-400 text-xs">
                      {new Date(v.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setPlayVideo(v)}
                          className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center hover:bg-indigo-100 transition-all cursor-pointer">
                          <FiPlay className="text-base" />
                        </button>
                        <button onClick={() => setDeleteId(v._id)}
                          className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all cursor-pointer">
                          <FiTrash2 className="text-base" />
                        </button>
                      </div>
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

export default ManageVideos;