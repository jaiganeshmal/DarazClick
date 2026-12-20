import React, { useState, useEffect, useRef } from "react";
import {
    FiPackage, FiPlus, FiEdit2, FiTrash2, FiX,
    FiCheckCircle, FiStar, FiPlay, FiLock, FiUnlock,
    FiGift, FiUpload, FiCalendar, FiLink,
} from "react-icons/fi";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

// ✅ day field added
// const EMPTY_TASK = { type: "Rating", title: "", day: "", link: "", productImageFile: null, productImagePreview: "", videoFile: null, videoFileName: "", videoUrl: null, earning: "" };
const EMPTY_TASK = { type: "Rating", title: "", day: "", link: "", linkImageFile: null, linkImagePreview: "", productImageFile: null, productImagePreview: "", videoFile: null, videoFileName: "", videoUrl: null, earning: "" };
const EMPTY_PKG = { name: "", level: "", price: "", referralsRequired: 0, welcomeBonus: "", status: "active", tasks: [] };

// ─── Task Badge ───────────────────────────────────────────────
const TaskBadge = ({ type }) => {
    const styles = {
        Rating: { bg: "bg-amber-100 text-amber-600", icon: <FiStar className="text-xs" /> },
        Video: { bg: "bg-blue-100 text-blue-600", icon: <FiPlay className="text-xs" /> },
        Link: { bg: "bg-emerald-100 text-emerald-600", icon: <FiLink className="text-xs" /> },
    };
    const s = styles[type] || styles.Rating;
    return (
        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${s.bg}`}>
            {s.icon} {type}
        </span>
    );
};

// ─── Image Upload Field ───────────────────────────────────────
const ImageUploadField = ({ preview, onChange }) => {
    const inputRef = useRef();
    const pick = (f) => {
        if (!f || !f.type.startsWith("image/")) return;
        onChange({ file: f, preview: URL.createObjectURL(f) });
    };
    if (preview) {
        return (
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-orange-200">
                <img src={preview} alt="" loading="lazy" className="w-full h-full object-cover" />
                <button type="button" onClick={() => onChange({ file: null, preview: "" })}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer">
                    <FiX className="text-xs" />
                </button>
            </div>
        );
    }
    return (
        <>
            <div onClick={() => inputRef.current.click()}
                className="w-full border-2 border-dashed border-slate-200 hover:border-orange-400 bg-slate-50 hover:bg-orange-50 rounded-2xl flex flex-col items-center justify-center gap-1.5 py-5 cursor-pointer transition-all">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                    <FiUpload className="text-white text-base" />
                </div>
                <p className="text-slate-500 text-xs font-semibold">Upload Product Image</p>
                <p className="text-slate-400 text-xs">JPG, PNG, WEBP</p>
            </div>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files[0])} />
        </>
    );
};

// ─── Video Upload Field ───────────────────────────────────────
const VideoUploadField = ({ videoUrl, videoFileName, onChange }) => {
    const inputRef = useRef();
    const [drag, setDrag] = useState(false);
    const pick = (f) => {
        if (!f || !f.type.startsWith("video/")) return;
        onChange({ file: f, url: URL.createObjectURL(f), name: f.name });
    };
    if (videoUrl) {
        return (
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
                <video src={videoUrl} controls className="w-full h-full object-contain" />
                <button type="button" onClick={() => onChange({ file: null, url: null, name: "" })}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer">
                    <FiX className="text-xs" />
                </button>
                <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-lg truncate max-w-[80%]">{videoFileName}</div>
            </div>
        );
    }
    return (
        <>
            <div onClick={() => inputRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
                className={`w-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-1.5 py-5 cursor-pointer transition-all ${drag ? "border-purple-400 bg-purple-50" : "border-slate-200 bg-slate-50 hover:border-purple-300 hover:bg-purple-50/40"
                    }`}>
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                    <FiUpload className="text-white text-base" />
                </div>
                <p className="text-slate-500 text-xs font-semibold">Click or drag video here</p>
                <p className="text-slate-400 text-xs">MP4, MOV, AVI</p>
            </div>
            <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={(e) => pick(e.target.files[0])} />
        </>
    );
};

// ─── Package Modal ────────────────────────────────────────────
const PackageModal = ({ pkg, onClose, onSave, saving }) => {
    const [form, setForm] = useState(pkg || EMPTY_PKG);
    const [tasks, setTasks] = useState(pkg?.tasks || []);
    const [newTask, setNewTask] = useState({ ...EMPTY_TASK });

    const handleForm = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const handleTask = (e) => setNewTask({ ...newTask, [e.target.name]: e.target.value });

    const addTask = () => {
        if (!newTask.title || !newTask.earning) return toast.error("Task title and earning required.");
        if (!newTask.day || Number(newTask.day) < 1) return toast.error("Please enter a valid Day number (min 1).");
        if (newTask.type === "Rating" && !newTask.productImagePreview) return toast.error("Please upload a product image.");
        if (newTask.type === "Video" && !newTask.videoFileName) return toast.error("Please upload a video file.");
        if (newTask.type === "Link" && !newTask.link) return toast.error("Please enter a URL link.");
        if (newTask.type === "Link" && !newTask.linkImagePreview) return toast.error("Please upload a product image for link task.");
        setTasks(prev => [...prev, { ...newTask, id: Date.now() }]);
        setNewTask({ ...EMPTY_TASK });
    };

    const removeTask = (id) => setTasks(tasks.filter(t => (t.id || t._id) !== id));

    const handleSave = () => {
        if (!form.name || form.level === "" || !form.price) return toast.error("Package name, level and price required.");
        if (!form.welcomeBonus) return toast.error("Welcome bonus required.");
        onSave({ ...form, tasks });
    };

    // Group tasks by day for display
    const tasksByDay = tasks.reduce((acc, t) => {
        const d = t.day || 1;
        if (!acc[d]) acc[d] = [];
        acc[d].push(t);
        return acc;
    }, {});
    const sortedDays = Object.keys(tasksByDay).map(Number).sort((a, b) => a - b);

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] px-6 py-5 flex items-center justify-between">
                    <h3 className="text-white font-bold text-lg">{pkg?._id ? `Edit — ${pkg.name}` : "Add New Package"}</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white cursor-pointer"><FiX className="text-xl" /></button>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Package Info</p>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">Package Name</label>
                            <input name="name" value={form.name} onChange={handleForm} placeholder="e.g. Starter"
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">Level</label>
                            <select name="level" value={form.level} onChange={handleForm}
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                                <option value="">Select Level</option>
                                {[0, 1, 2, 3, 4, 5].map(l => <option key={l} value={l}>Level {l}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">Price (Rs)</label>
                            <input name="price" type="number" value={form.price} onChange={handleForm} placeholder="990"
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">Referrals Required</label>
                            <input name="referralsRequired" type="number" value={form.referralsRequired} onChange={handleForm}
                                className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold flex items-center gap-1.5">
                            <FiGift className="text-orange-500" /> Welcome Bonus (Rs) — One time on first purchase
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500 font-bold text-sm">Rs</span>
                            <input name="welcomeBonus" type="number" value={form.welcomeBonus} onChange={handleForm} placeholder="100"
                                className="w-full pl-10 pr-4 py-3 rounded-2xl border-2 border-orange-200 bg-orange-50 text-slate-700 text-sm outline-none focus:border-orange-400 transition-all font-bold" />
                        </div>
                        <p className="text-orange-500 text-xs">Added to user balance on first purchase.</p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-slate-500 text-xs font-semibold">Status</label>
                        <select name="status" value={form.status} onChange={handleForm}
                            className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 text-sm outline-none cursor-pointer">
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="h-px bg-slate-100" />
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                        Tasks ({tasks.length}) — {sortedDays.length} Day{sortedDays.length !== 1 ? "s" : ""}
                    </p>

                    {/* ✅ Tasks grouped by day */}
                    {sortedDays.length > 0 && sortedDays.map(day => (
                        <div key={day} className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <FiCalendar className="text-orange-500 text-sm" />
                                <p className="text-slate-600 text-xs font-bold uppercase tracking-wide">Day {day}</p>
                            </div>
                            {tasksByDay[day].map((task) => (
                                <div key={task.id || task._id} className="flex items-center gap-3 bg-slate-50 rounded-2xl px-4 py-3">
                                    {task.type === "Rating"
                                        ? (task.productImagePreview || task.productImage)
                                            ? <img src={task.productImagePreview || task.productImage} alt="" loading="lazy" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                                            : <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0"><FiStar className="text-amber-500 text-sm" /></div>
                                        : task.type === "Video"
                                            ? (task.videoUrl || task.videoFile)
                                                ? <video src={task.videoUrl || task.videoFile} className="w-8 h-8 rounded-lg object-cover flex-shrink-0 bg-black" muted />
                                                : <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0"><FiPlay className="text-blue-500 text-sm" /></div>
                                            : (task.productImagePreview || task.productImage)
                                                ? <img src={task.productImagePreview || task.productImage} alt="" loading="lazy" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                                                : <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0"><FiLink className="text-emerald-500 text-sm" /></div>

                                    }
                                    <TaskBadge type={task.type} />
                                    <span className="flex-1 text-slate-700 text-sm font-medium truncate">{task.title}</span>
                                    <span className="text-emerald-600 font-bold text-sm flex-shrink-0">Rs {task.earning}</span>
                                    <button onClick={() => removeTask(task.id || task._id)}
                                        className="w-7 h-7 rounded-xl bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-100 cursor-pointer flex-shrink-0">
                                        <FiX className="text-sm" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ))}

                    {/* ✅ Add Task — 3 column grid with Day field */}
                    <div className="bg-slate-50 rounded-2xl p-4 flex flex-col gap-3 border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Add Task</p>

                        {/* Row 1: Type, Day, Earning */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-slate-500 text-xs font-semibold">Task Type</label>
                                <select name="type" value={newTask.type}
                                    onChange={(e) => setNewTask({ ...EMPTY_TASK, type: e.target.value, day: newTask.day })}
                                    className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm outline-none cursor-pointer">
                                    <option value="Rating">⭐ Rating</option>
                                    <option value="Video">🎥 Video</option>
                                    <option value="Link">🔗 Link</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-slate-500 text-xs font-semibold flex items-center gap-1">
                                    <FiCalendar className="text-orange-400 text-xs" /> Day #
                                </label>
                                <input name="day" type="number" min="1" value={newTask.day} onChange={handleTask}
                                    placeholder="1"
                                    className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-slate-500 text-xs font-semibold">Earning (Rs)</label>
                                <input name="earning" type="number" value={newTask.earning} onChange={handleTask}
                                    placeholder="20"
                                    className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                            </div>
                        </div>

                        {/* Row 2: Title */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">Task Title</label>
                            <input name="title" value={newTask.title} onChange={handleTask}
                                placeholder="e.g. Rate this product"
                                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                        </div>

                        {/* Row 3: File */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-500 text-xs font-semibold">
                                {newTask.type === "Rating" ? "Product Image" : newTask.type === "Video" ? "Video File" : "URL Link"}
                            </label>
                            {newTask.type === "Rating" ? (
                                <ImageUploadField
                                    preview={newTask.productImagePreview}
                                    onChange={({ file, preview }) => setNewTask(t => ({ ...t, productImageFile: file, productImagePreview: preview }))}
                                />
                            ) : newTask.type === "Video" ? (
                                <VideoUploadField
                                    videoUrl={newTask.videoUrl}
                                    videoFileName={newTask.videoFileName}
                                    onChange={({ file, url, name }) => setNewTask(t => ({ ...t, videoFile: file, videoUrl: url, videoFileName: name }))}
                                />
                            ) : (
                                <div className="flex flex-col gap-2">
                                    <input name="link" value={newTask.link} onChange={handleTask}
                                        placeholder="https://example.com/product"
                                        className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm outline-none focus:border-orange-400 transition-all" />
                                    <label className="text-slate-500 text-xs font-semibold">Product Image (shown to user)</label>
                                    <ImageUploadField
                                        preview={newTask.linkImagePreview}
                                        onChange={({ file, preview }) => setNewTask(t => ({ ...t, linkImageFile: file, linkImagePreview: preview }))}
                                    />
                                </div>
                            )}
                        </div>

                        <button onClick={addTask}
                            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                            <FiPlus /> Add to Day {newTask.day || "?"}
                        </button>
                    </div>
                </div>

                <div className="px-6 pb-6 pt-3 flex gap-3">
                    <button onClick={handleSave} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiCheckCircle /> {saving ? "Saving..." : "Save Package"}
                    </button>
                    <button onClick={onClose}
                        className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-500 font-semibold hover:bg-slate-200 transition-all cursor-pointer">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Package Card ─────────────────────────────────────────────
const PackageCard = ({ pkg, onEdit, onDelete, onToggle }) => {
    const isActive = pkg.status === "Active" || pkg.status === "active";
    const dailyEarning = (pkg.tasks || []).reduce((s, t) => s + Number(t.earning), 0);
    const totalDays = pkg.tasks?.length
        ? Math.max(...pkg.tasks.map(t => t.day || 1))
        : 0;

    return (
        <div className={`bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col border-2 ${isActive ? "border-slate-100" : "border-dashed border-slate-200"}`}>
            <div className={`px-5 py-4 flex items-center justify-between ${isActive ? "bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]" : "bg-slate-200"}`}>
                <div>
                    <p className={`text-xs font-semibold uppercase tracking-widest ${isActive ? "text-white/70" : "text-slate-400"}`}>Level {pkg.level}</p>
                    <h3 className={`font-extrabold text-xl ${isActive ? "text-white" : "text-slate-500"}`}>{pkg.name}</h3>
                    <p className={`text-xs mt-0.5 ${isActive ? "text-white/60" : "text-slate-400"}`}>
                        {pkg.referralsRequired === 0 ? "No referrals needed" : `${pkg.referralsRequired} referrals required`}
                    </p>
                </div>
                <div className="text-right">
                    <p className={`font-extrabold text-2xl ${isActive ? "text-white" : "text-slate-400"}`}>Rs {Number(pkg.price).toLocaleString()}</p>
                    <p className={`text-xs ${isActive ? "text-white/60" : "text-slate-400"}`}>Package Price</p>
                </div>
            </div>

            {/* Welcome Bonus */}
            <div className="mx-4 mt-4">
                <div className={`rounded-2xl px-4 py-3 flex items-center gap-3 ${isActive ? "bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200" : "bg-slate-50 border border-slate-200"}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isActive ? "bg-orange-100" : "bg-slate-200"}`}>
                        <FiGift className={`text-lg ${isActive ? "text-orange-500" : "text-slate-400"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold ${isActive ? "text-orange-500" : "text-slate-400"}`}>Welcome Bonus</p>
                        <p className={`font-extrabold text-xl leading-tight ${isActive ? "text-orange-600" : "text-slate-400"}`}>Rs {Number(pkg.welcomeBonus || 0).toLocaleString()}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full block ${isActive ? "bg-orange-100 text-orange-600" : "bg-slate-200 text-slate-500"}`}>One Time</span>
                        {/* ✅ Total days show */}
                        {totalDays > 0 && (
                            <p className={`text-xs mt-1 font-semibold ${isActive ? "text-orange-400" : "text-slate-400"}`}>
                                {totalDays} Days
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Tasks */}
            <div className="px-4 py-4 flex flex-col gap-2 flex-1">
                <div className="flex items-center justify-between mb-1">
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Tasks ({(pkg.tasks || []).length})</p>
                    <span className="text-purple-600 font-extrabold text-sm">Rs {dailyEarning} <span className="text-slate-400 font-normal text-xs">/ day</span></span>
                </div>
                {(pkg.tasks || []).length === 0 ? (
                    <p className="text-slate-300 text-sm">No tasks added</p>
                ) : (pkg.tasks || []).map((task, idx) => (
                    <div key={task._id || task.id || idx} className="flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-2.5">
                        {task.type === "Rating"
                            ? (task.productImagePreview || task.productImage)
                                ? <img src={task.productImagePreview || task.productImage} alt="" loading="lazy" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                                : <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0"><FiStar className="text-amber-500 text-sm" /></div>
                            : task.type === "Video"
                                ? (task.videoUrl || task.videoFile)
                                    ? <video src={task.videoUrl || task.videoFile} className="w-8 h-8 rounded-lg object-cover flex-shrink-0 bg-black" muted />
                                    : <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0"><FiPlay className="text-blue-500 text-sm" /></div>
                                : (task.productImage)
                                    ? <img src={task.productImage} alt="" loading="lazy" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                                    : <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0"><FiLink className="text-emerald-500 text-sm" /></div>
                        }
                        <div className="flex-1 min-w-0">
                            <p className="text-slate-700 text-xs font-semibold truncate">{task.title}</p>
                            <TaskBadge type={task.type} />
                        </div>
                        {/* ✅ Day + earning */}
                        <div className="text-right flex-shrink-0">
                            <span className="text-emerald-600 font-bold text-xs block">+Rs {task.earning}</span>
                            <span className="text-slate-400 text-xs">Day {task.day || 1}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="px-4 pb-4 flex gap-2">
                <button onClick={() => onEdit(pkg)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-50 text-amber-500 font-semibold text-sm hover:bg-amber-100 cursor-pointer transition-all">
                    <FiEdit2 className="text-sm" /> Edit
                </button>
                <button onClick={() => onToggle(pkg._id, pkg.status)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition-all ${isActive ? "bg-slate-100 text-slate-500 hover:bg-slate-200" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        }`}>
                    {isActive ? <><FiLock className="text-sm" /> Disable</> : <><FiUnlock className="text-sm" /> Enable</>}
                </button>
                <button onClick={() => onDelete(pkg._id)}
                    className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 cursor-pointer flex-shrink-0">
                    <FiTrash2 className="text-sm" />
                </button>
            </div>
        </div>
    );
};

// ─── Main ManagePackages ──────────────────────────────────────
const ManagePackages = () => {
    const [packages, setPackages] = useState([]);
    const [modal, setModal] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // fetchPackages
    const fetchPackages = async () => {
        setLoading(true);
        try {
            const res = await api.get("/admin/packages");
            setPackages(res.data.data || []);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPackages(); }, []);

    // handleSave — pura function update karo
    const handleSave = async (form) => {
        setSaving(true);
        try {
            let packageId;

            if (modal?._id) {
                await api.put(`/admin/packages/${modal._id}`, {
                    name: form.name,
                    level: Number(form.level),
                    price: Number(form.price),
                    referralsRequired: Number(form.referralsRequired) || 0,
                    welcomeBonus: Number(form.welcomeBonus),
                    status: form.status.toLowerCase(),
                });
                packageId = modal._id;

                // ✅ Purani tasks jo remove ho gayi hain unhe delete karo
                const originalTaskIds = (modal.tasks || []).map(t => t._id).filter(Boolean);
                const currentTaskIds = form.tasks.filter(t => t._id).map(t => t._id);
                const deletedTaskIds = originalTaskIds.filter(id => !currentTaskIds.includes(id));

                for (const taskId of deletedTaskIds) {
                    try {
                        await api.delete(`/admin/packages/${packageId}/tasks/${taskId}`);
                    } catch (taskErr) {
                        toast.error(`Task delete failed: ${taskErr.response?.data?.message}`);
                    }
                }

                const newTasks = form.tasks.filter(t => !t._id);
                for (const task of newTasks) {
                    const taskData = new FormData();
                    taskData.append("title", task.title);
                    taskData.append("type", task.type);
                    taskData.append("earning", String(task.earning));
                    taskData.append("day", String(task.day || 1));
                    taskData.append("link", task.link || "");
                    if (task.type === "Rating" && task.productImageFile) taskData.append("file", task.productImageFile);
                    if (task.type === "Video" && task.videoFile) taskData.append("file", task.videoFile);
                    if (task.type === "Link" && task.linkImageFile) taskData.append("file", task.linkImageFile);
                    try {
                        await api.post(`/admin/packages/${packageId}/tasks`, taskData, {
                            headers: { "Content-Type": "multipart/form-data" },
                        });
                    } catch (taskErr) {
                        toast.error(`Task "${task.title}" upload failed: ${taskErr.response?.data?.message}`);
                    }
                }
                await fetchPackages();
                toast.success("Package updated successfully!");
            } else {
                const res = await api.post("/admin/packages", {
                    name: form.name,
                    level: Number(form.level),
                    price: Number(form.price),
                    referralsRequired: Number(form.referralsRequired) || 0,
                    welcomeBonus: Number(form.welcomeBonus),
                    dailyTasks: form.tasks?.length || 0,
                    status: form.status,
                });
                packageId = res.data.data._id;

                for (const task of form.tasks) {
                    const taskData = new FormData();
                    taskData.append("title", task.title);
                    taskData.append("type", task.type);
                    taskData.append("earning", String(task.earning));
                    taskData.append("day", String(task.day || 1));
                    taskData.append("link", task.link || "");
                    if (task.type === "Rating" && task.productImageFile) taskData.append("file", task.productImageFile);
                    if (task.type === "Video" && task.videoFile) taskData.append("file", task.videoFile);
                    if (task.type === "Link" && task.linkImageFile) taskData.append("file", task.linkImageFile);
                    try {
                        await api.post(`/admin/packages/${packageId}/tasks`, taskData, {
                            headers: { "Content-Type": "multipart/form-data" },
                        });
                    } catch (taskErr) {
                        toast.error(`Task "${task.title}" upload failed: ${taskErr.response?.data?.message}`);
                    }
                }
                await fetchPackages();
                toast.success("Package created successfully!");
            }

            setModal(null);
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    // handleToggle
    const handleToggle = async (id, currentStatus) => {
        const newStatus = currentStatus === "active" ? "inactive" : "active";
        try {
            await api.put(`/admin/packages/${id}`, { status: newStatus });
            setPackages(prev => prev.map(p => p._id === id ? { ...p, status: newStatus } : p));
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    // handleDelete
    const handleDelete = async (id) => {
        try {
            await api.delete(`/admin/packages/${id}`);
            setPackages(prev => prev.filter(p => p._id !== id));
            setDeleteId(null);
            toast.success("Package deleted successfully!");
        } catch (err) {
            toast.error(err.response?.data?.message || "Something went wrong");
        }
    };

    const totalTasks = packages.reduce((s, p) => s + (p.tasks || []).length, 0);
    const maxBonus = packages.length ? Math.max(...packages.map(p => Number(p.welcomeBonus || 0))) : 0;

    return (
        <>
            {modal && (
                <PackageModal
                    pkg={modal === "add" ? null : modal}
                    onClose={() => setModal(null)}
                    onSave={handleSave}
                    saving={saving}
                />
            )}

            {deleteId && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 flex flex-col gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
                            <FiTrash2 className="text-red-500 text-2xl" />
                        </div>
                        <h3 className="text-slate-800 font-bold text-lg text-center">Delete Package?</h3>
                        <p className="text-slate-400 text-sm text-center">All tasks in this package will also be removed.</p>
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

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                        { label: "Packages", value: packages.length, bg: "bg-slate-50", color: "text-slate-700" },
                        { label: "Total Tasks", value: totalTasks, bg: "bg-purple-50", color: "text-purple-600" },
                        { label: "Active", value: packages.filter(p => p.status === "active").length, bg: "bg-emerald-50", color: "text-emerald-600" },
                        { label: "Max Bonus", value: `Rs ${maxBonus.toLocaleString()}`, bg: "bg-orange-50", color: "text-orange-600" },
                    ].map((s) => (
                        <div key={s.label} className={`${s.bg} rounded-2xl px-5 py-4`}>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
                            <p className={`${s.color} text-2xl font-extrabold mt-1`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FiPackage className="text-orange-500 text-lg" />
                        <h3 className="text-slate-800 font-bold text-base">Packages & Tasks</h3>
                    </div>
                    <button onClick={() => setModal("add")}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer">
                        <FiPlus /> Add Package
                    </button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {Array(3).fill(0).map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col border-2 border-slate-100">
                                <Skeleton height={90} borderRadius={0} />
                                <div className="mx-4 mt-4">
                                    <Skeleton height={64} borderRadius={16} />
                                </div>
                                <div className="px-4 py-4 flex flex-col gap-2">
                                    <div className="flex justify-between mb-1">
                                        <Skeleton width={80} height={10} borderRadius={6} />
                                        <Skeleton width={60} height={10} borderRadius={6} />
                                    </div>
                                    {Array(2).fill(0).map((_, j) => (
                                        <div key={j} className="flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-2.5">
                                            <Skeleton width={32} height={32} borderRadius={8} />
                                            <div className="flex-1 flex flex-col gap-1">
                                                <Skeleton width={100} height={10} borderRadius={6} />
                                                <Skeleton width={60} height={18} borderRadius={20} />
                                            </div>
                                            <Skeleton width={50} height={10} borderRadius={6} />
                                        </div>
                                    ))}
                                </div>
                                <div className="px-4 pb-4 flex gap-2">
                                    <Skeleton height={38} borderRadius={12} className="flex-1" />
                                    <Skeleton height={38} borderRadius={12} className="flex-1" />
                                    <Skeleton width={40} height={38} borderRadius={12} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {packages.map((pkg) => (
                            <PackageCard key={pkg._id} pkg={pkg}
                                onEdit={(p) => setModal(p)}
                                onDelete={(id) => setDeleteId(id)}
                                onToggle={handleToggle}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default ManagePackages;