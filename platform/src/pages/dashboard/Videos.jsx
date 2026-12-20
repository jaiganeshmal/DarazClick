import React, { useState, useEffect } from "react";
import api from "../../services/api";
import {
  FiPlay, FiCheckCircle, FiAward,
  FiStar, FiClock, FiCalendar,
} from "react-icons/fi";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";

const STAR_LABELS = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

const LEVEL_COLORS = {
  0: "from-slate-500 to-slate-700",
  1: "from-amber-500 to-orange-600",
  2: "from-slate-400 to-slate-600",
  3: "from-yellow-400 to-amber-500",
  4: "from-cyan-500 to-blue-600",
  5: "from-[#7B2FF7] to-[#E91E8C]",
};

const LEVEL_NAMES = {
  0: "Starter", 1: "Bronze", 2: "Silver",
  3: "Gold", 4: "Platinum", 5: "Diamond",
};

// ── Star Picker ───────────────────────────────────────────────
const StarPicker = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    {[1, 2, 3, 4, 5].map((s) => (
      <button key={s} onClick={() => onChange(s)}
        className="cursor-pointer hover:scale-125 active:scale-95 transition-all focus:outline-none">
        <svg viewBox="0 0 24 24" className="w-8 h-8"
          fill={s <= value ? "#f59e0b" : "none"}
          stroke={s <= value ? "#f59e0b" : "#d1d5db"} strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
        </svg>
      </button>
    ))}
  </div>
);

const StarDisplay = ({ value }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <svg key={s} viewBox="0 0 24 24" className="w-3.5 h-3.5"
        fill={s <= value ? "#f59e0b" : "none"}
        stroke={s <= value ? "#f59e0b" : "#d1d5db"} strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    ))}
  </div>
);

// ── Video Card ────────────────────────────────────────────────
const VideoCard = ({ video, onComplete, onRefresh }) => {
  const [expanded, setExpanded] = useState(false);
  const [watched, setWatched] = useState(false);
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const isCompleted = video.completed || done;

  const handleSubmit = async () => {
    if (!watched || stars === 0) return;
    setLoading(true);
    try {
      const res = await onComplete(video._id || video.id, stars);
      setDone(true);
      toast.success(`Earned Rs ${video.earning}!`);
      if (res?.data?.dayCompleted) {
        setTimeout(() => onRefresh(), 1500);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit video task");
    }
    setLoading(false);
  };

  const videoSrc = video.videoFile || video.videoUrl || null;

  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-sm transition-all duration-200 ${isCompleted ? "border-l-4 border-emerald-400" : "border-l-4 border-blue-400"
      }`}>

      {/* Card row */}
      <div className="flex items-center gap-4 px-5 py-4 cursor-pointer"
        onClick={() => !isCompleted && setExpanded(!expanded)}>

        {/* Thumbnail / Video preview */}
        <div className="w-16 h-12 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0 relative">
          {videoSrc ? (
            <video src={videoSrc} className="w-full h-full object-cover" muted preload="metadata"
              onLoadedMetadata={e => { e.target.currentTime = 1; }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
              <FiPlay className="text-white text-base" />
            </div>
          )}
          {isCompleted ? (
            <div className="absolute inset-0 bg-emerald-500/80 flex items-center justify-center">
              <FiCheckCircle className="text-white text-lg" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center">
                <FiPlay className="text-slate-800 text-xs ml-0.5" />
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-slate-800 font-bold text-sm truncate mt-0.5">{video.title}</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-slate-400 text-xs">
              <FiCalendar className="text-xs" /> Day {video.day || 1}
            </span>
            {isCompleted && <StarDisplay value={video.userRating || stars} />}
          </div>
        </div>

        {/* Earning */}
        <div className="text-right flex-shrink-0">
          <p className={`font-extrabold text-base ${isCompleted ? "text-emerald-500" : "text-slate-700"}`}>
            {isCompleted ? "+" : ""}Rs {video.earning}
          </p>
          <p className={`text-xs font-semibold ${isCompleted ? "text-emerald-400" : "text-slate-400"}`}>
            {isCompleted ? "Earned" : "Reward"}
          </p>
        </div>
      </div>

      {/* Expanded */}
      {expanded && !isCompleted && (
        <div className="px-5 pb-5 border-t border-slate-50 pt-4 flex flex-col gap-4">

          {/* Video player */}
          {videoSrc ? (
            <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-video">
              <video src={videoSrc} controls className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-900 aspect-video flex items-center justify-center">
              <p className="text-slate-500 text-sm">No video available</p>
            </div>
          )}

          {/* Steps */}
          <div className="flex flex-col gap-3">
            {/* Step 1 */}
            <div className={`rounded-2xl p-4 flex items-center gap-3 ${watched ? "bg-emerald-50 border border-emerald-200" : "bg-slate-50"}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${watched ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                {watched ? <FiCheckCircle className="text-sm" /> : "1"}
              </div>
              <p className={`flex-1 font-semibold text-sm ${watched ? "text-emerald-700" : "text-slate-500"}`}>
                {watched ? "Video watched ✓" : "Watch the complete video above"}
              </p>
              {!watched && (
                <button onClick={() => setWatched(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-500 text-white text-xs font-bold cursor-pointer hover:bg-blue-600 transition-all">
                  Mark Done
                </button>
              )}
            </div>

            {/* Step 2 */}
            <div className={`rounded-2xl p-4 ${!watched ? "bg-slate-50 opacity-50" : "bg-amber-50 border border-amber-200"}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${stars > 0 ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {stars > 0 ? <FiCheckCircle className="text-sm" /> : "2"}
                </div>
                <p className="font-semibold text-sm text-slate-600">Rate this video</p>
              </div>
              {watched && (
                <>
                  <StarPicker value={stars} onChange={setStars} />
                  {stars > 0 && (
                    <p className="text-amber-600 text-xs font-semibold mt-2">{STAR_LABELS[stars]} · {stars}/5 stars</p>
                  )}
                </>
              )}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={!watched || stars === 0 || loading}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${watched && stars > 0 && !loading
              ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200 hover:opacity-90 active:scale-95 cursor-pointer"
              : "bg-slate-100 text-slate-300 cursor-not-allowed"
              }`}>
            <FiCheckCircle />
            {loading ? "Submitting..." : watched && stars > 0 ? `Submit & Earn Rs ${video.earning}` : "Complete the steps above"}
          </button>
        </div>
      )}
    </div>
  );
};

// ── Main Videos ───────────────────────────────────────────────
const Videos = () => {
  const [videos, setVideos] = useState([]);
  const [dayInfo, setDayInfo] = useState(null);
  const [userLevel, setUserLevel] = useState(0);
  const [packageName, setPackageName] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const [videoRes, dashRes] = await Promise.all([
        api.get("/videos/my-videos"),
        api.get("/user/dashboard"),
      ]);

      setVideos(videoRes.data.data || []);
      setDayInfo(videoRes.data.dayInfo || null);

      if (dashRes.data.data) {
        setUserLevel(dashRes.data.data.level || 0);
        setPackageName(dashRes.data.data.packageName || "");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load videos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVideos(); }, []);

  const handleComplete = async (videoId, stars) => {
    const res = await api.post(`/videos/${videoId}/complete`, { stars });
    setVideos(prev => prev.map(v =>
      (v._id === videoId || v.id === videoId) ? { ...v, completed: true, userRating: stars } : v
    ));
    return res.data;
  };

  const completed = videos.filter(v => v.completed).length;
  const total = videos.length;
  const earned = videos.filter(v => v.completed).reduce((s, v) => s + v.earning, 0);
  const pendingEarning = videos.filter(v => !v.completed).reduce((s, v) => s + v.earning, 0);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const color = LEVEL_COLORS[userLevel] || LEVEL_COLORS[0];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">
          <Skeleton height={160} borderRadius={24} />
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map(i => <Skeleton key={i} height={56} borderRadius={16} />)}
          </div>
          {[1, 2, 3].map(i => <Skeleton key={i} height={76} borderRadius={16} />)}
        </div>
      </div>
    );
  }

  // All days completed
  if (dayInfo?.allCompleted && total === 0) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 font-sans">
        <div className={`bg-gradient-to-br ${color} rounded-3xl px-8 py-10 text-center text-white max-w-sm w-full`}>
          <div className="text-5xl mb-4">🏆</div>
          <div className="text-2xl font-extrabold mb-2">All Days Done!</div>
          <div className="text-white/80 text-sm">
            You completed all {dayInfo.totalDays} days of videos. Great work!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">
        
        {/* Header */}
        <div className={`bg-gradient-to-r ${color} rounded-3xl px-6 py-6 shadow-xl`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Video Room</p>
              <h2 className="text-white font-extrabold text-2xl mt-0.5">Watch & Earn</h2>
              <p className="text-white/60 text-sm mt-1">
                {LEVEL_NAMES[userLevel] || "Level " + userLevel}
                {dayInfo && ` · Day ${dayInfo.currentDay} of ${dayInfo.totalDays}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-white/70 text-xs">Pending Earn</p>
              <p className="text-white font-extrabold text-2xl">Rs {pendingEarning}</p>
            </div>
          </div>

          {/* Day progress */}
          {dayInfo && dayInfo.totalDays > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-white/70 mb-1">
                <span>Day Progress: {dayInfo.completedDays?.length || 0}/{dayInfo.totalDays} days</span>
                <span>{Math.round(((dayInfo.completedDays?.length || 0) / dayInfo.totalDays) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white/70 rounded-full transition-all duration-700"
                  style={{ width: `${Math.round(((dayInfo.completedDays?.length || 0) / dayInfo.totalDays) * 100)}%` }} />
              </div>
            </div>
          )}

          {/* Today progress */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-white/70 mb-1.5">
              <span>{completed} of {total} today</span>
              <span>{pct}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: "⏳", label: "Remaining", value: total - completed, color: "#ef4444", bg: "#fff0ee" },
            { icon: "✅", label: "Done", value: completed, color: "#10b981", bg: "#ecfdf5" },
            { icon: "💰", label: "Earned", value: `Rs ${earned}`, color: "#7c3aed", bg: "#f5f3ff" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-3 flex items-center gap-2.5 shadow-sm">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                style={{ background: s.bg }}>{s.icon}</div>
              <div>
                <div className="text-xs text-slate-400">{s.label}</div>
                <div className="text-sm font-bold" style={{ color: s.color }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* No videos */}
        {total === 0 && !dayInfo?.allCompleted && (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <div className="text-4xl mb-3">📹</div>
            <p className="text-slate-700 font-bold mb-1">No Videos Available</p>
            <p className="text-slate-400 text-sm">No videos configured for your level yet.</p>
          </div>
        )}

        {/* Video list */}
        <div className="flex flex-col gap-3">
          {videos.map((video) => (
            <VideoCard
              key={video._id || video.id}
              video={video}
              onComplete={handleComplete}
              onRefresh={fetchVideos}
            />
          ))}
        </div>

        {/* Today all done */}
        {total > 0 && completed === total && !dayInfo?.allCompleted && (
          <div className={`bg-gradient-to-r ${color} rounded-2xl p-6 text-center text-white`}>
            <div className="text-4xl mb-3">🎉</div>
            <div className="text-xl font-extrabold mb-1">Day {dayInfo?.currentDay} Complete!</div>
            <div className="text-white/80 text-sm">
              Rs {earned} added to balance. Come back for Day {(dayInfo?.currentDay || 0) + 1}!
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Videos;