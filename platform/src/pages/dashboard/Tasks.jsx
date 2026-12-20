import React, { useState, useEffect } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import Skeleton from "react-loading-skeleton";

const STAR_LABELS = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

// ── Image Modal ───────────────────────────────────────────────
const ImageModal = ({ src, onClose }) => {
  if (!src) return null;
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)",
      zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <button onClick={onClose} style={{
        position: "absolute", top: 16, right: 16, background: "white",
        border: "none", borderRadius: "50%", width: 36, height: 36,
        fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center",
        justifyContent: "center", fontWeight: 700,
      }}>✕</button>
      <img src={src} alt="Product" loading="lazy" onClick={e => e.stopPropagation()} style={{
        maxWidth: "100%", maxHeight: "85vh", borderRadius: 16, objectFit: "contain",
      }} />
    </div>
  );
};

// ── Star Picker ───────────────────────────────────────────────
const StarPicker = ({ value, onChange }) => (
  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
    {[1, 2, 3, 4, 5].map(s => (
      <button key={s} type="button" onClick={() => onChange(s)} style={{
        background: "none", border: "none", cursor: "pointer", padding: 4,
        fontSize: 30, lineHeight: 1, transition: "transform 0.15s",
        WebkitTapHighlightColor: "transparent",
      }}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.2)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
        aria-label={`${s} stars`}
      >
        {s <= value ? "⭐" : "☆"}
      </button>
    ))}
  </div>
);

const StarDisplay = ({ value }) => (
  <div style={{ display: "flex", gap: 2 }}>
    {[1, 2, 3, 4, 5].map(s => (
      <span key={s} style={{ fontSize: 13 }}>{s <= value ? "⭐" : "☆"}</span>
    ))}
  </div>
);

// ── Completed Card ────────────────────────────────────────────
const CompletedCard = ({ task }) => (
  <div style={{ background: "#fff", border: "1px solid #e8e5e0", borderRadius: 22, overflow: "hidden" }}>
    <div style={{ height: 3, background: "linear-gradient(90deg,#10b981,#0d9488)" }} />
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px" }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14, background: "#d1fae5",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0,
      }}>✅</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 2 }}>
          {task.title}
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#1a1a1a" }}>Task Completed</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
          <StarDisplay value={task.userRating || 0} />
          <span style={{ fontSize: 12, color: "#64748b" }}>{STAR_LABELS[task.userRating || 0]}</span>
        </div>
      </div>
      <div style={{ textAlign: "right", marginLeft: "auto" }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#059669" }}>+Rs {task.earning}</div>
        <div style={{ fontSize: 11, color: "#6ee7b7", fontWeight: 600 }}>Earned</div>
      </div>
    </div>
  </div>
);

// ── Rating Task ───────────────────────────────────────────────
const RatingTask = ({ task, index, onComplete, onImageOpen }) => {
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (stars === 0) return;
    setLoading(true);
    await onComplete(task._id || task.id, stars);
    setDone(true);
    setLoading(false);
  };

  if (task.completed || done) {
    return <CompletedCard task={{ ...task, userRating: task.userRating || stars }} />;
  }

  // ── Image source: from API (productImage) ──
  const imgSrc = task.productImage || null;

  return (
    <div style={{ background: "#fff", border: "1px solid #e8e5e0", borderRadius: 22, overflow: "hidden" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#f59e0b,#ea580c)" }} />
      <div style={{ padding: 18 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 22, height: 22, borderRadius: "50%", background: "#fff7ed",
              color: "#ea580c", fontSize: 11, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{index + 1}</span>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              fontSize: 12, fontWeight: 600, padding: "5px 11px",
              borderRadius: 99, background: "#fff7ed", color: "#ea580c",
            }}>⭐ Rating Task</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a1a" }}>+Rs {task.earning}</span>
        </div>

        {/* Product Image from API */}
        {imgSrc ? (
          <div onClick={() => onImageOpen(imgSrc)} style={{
            width: "100%", aspectRatio: "4/3", borderRadius: 14, overflow: "hidden",
            background: "#f1eeea", marginBottom: 14, position: "relative", cursor: "zoom-in",
          }}>
            <img src={imgSrc} alt={task.title} loading="lazy" style={{
              width: "100%", height: "100%", objectFit: "cover", display: "block",
            }} />
            <span style={{
              position: "absolute", bottom: 10, right: 10,
              background: "rgba(0,0,0,0.45)", color: "white",
              borderRadius: 8, padding: "5px 8px", fontSize: 11, fontWeight: 600,
            }}>🔍 Tap to zoom</span>
          </div>
        ) : (
          <div style={{
            width: "100%", aspectRatio: "4/3", borderRadius: 14,
            background: "#f1eeea", marginBottom: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 40,
          }}>🛍️</div>
        )}

        {/* Title */}
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a", marginBottom: 4 }}>{task.title}</div>
        <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 16 }}>
          Share your honest rating about this product. Your review helps other shoppers.
        </p>

        {/* Rating box */}
        <div style={{
          background: "#fffbf5", border: "1px solid #fde68a",
          borderRadius: 14, padding: 16, marginBottom: 14,
        }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#92400e", marginBottom: 12 }}>
            How would you rate this product?
          </p>
          <StarPicker value={stars} onChange={setStars} />
          {stars > 0 && (
            <p style={{ fontSize: 13, fontWeight: 600, color: "#b45309" }}>
              {STAR_LABELS[stars]} · {stars}/5 stars
            </p>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={stars === 0 || loading} style={{
          width: "100%", padding: 15, border: "none", borderRadius: 14,
          fontSize: 14, fontWeight: 700,
          cursor: stars > 0 && !loading ? "pointer" : "not-allowed",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.2s",
          background: stars > 0 ? "linear-gradient(135deg,#f59e0b,#ea580c)" : "#f1f0ed",
          color: stars > 0 ? "white" : "#b0aaa2",
          boxShadow: stars > 0 ? "0 6px 20px rgba(245,158,11,0.35)" : "none",
        }}>
          ⭐ {loading ? "Submitting..." : stars > 0 ? `Submit & Earn Rs ${task.earning}` : "Select a rating to continue"}
        </button>
      </div>
    </div>
  );
};

// ── Video Task ────────────────────────────────────────────────
const VideoTask = ({ task, index, onComplete }) => {
  const [watched, setWatched] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!watched || stars === 0) return;
    setLoading(true);
    await onComplete(task._id || task.id, stars);
    setDone(true);
    setLoading(false);
  };

  if (task.completed || done) {
    return <CompletedCard task={{ ...task, userRating: task.userRating || stars }} />;
  }

  const canSubmit = watched && stars > 0;
  // Video source from API
  const videoSrc = task.videoFile || task.videoUrl || null;

  return (
    <div style={{ background: "#fff", border: "1px solid #e8e5e0", borderRadius: 22, overflow: "hidden" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#3b82f6,#6366f1)" }} />
      <div style={{ padding: 18 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 22, height: 22, borderRadius: "50%", background: "#eff6ff",
              color: "#3b82f6", fontSize: 11, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{index + 1}</span>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              fontSize: 12, fontWeight: 600, padding: "5px 11px",
              borderRadius: 99, background: "#eff6ff", color: "#3b82f6",
            }}>▶ Video Task</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a1a" }}>+Rs {task.earning}</span>
        </div>

        {/* Title */}
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a", marginBottom: 12 }}>{task.title}</div>

        {/* Video Player */}
        {videoSrc ? (
          <div style={{
            borderRadius: 14, overflow: "hidden", background: "#0f172a",
            aspectRatio: "16/9", marginBottom: 14, position: "relative", cursor: "pointer",
          }} onClick={() => setVideoOpen(true)}>
            {videoOpen ? (
              <video src={videoSrc} controls autoPlay style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
              <>
                <video src={videoSrc} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.7 }} muted />
                <div style={{
                  position: "absolute", inset: 0, display: "flex",
                  alignItems: "center", justifyContent: "center",
                }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: "50%",
                    background: "rgba(255,255,255,0.92)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 24, boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
                  }}>▶</div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div style={{
            width: "100%", aspectRatio: "16/9", borderRadius: 14,
            background: "#0f172a", marginBottom: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: 14, opacity: 0.5,
          }}>No video available</div>
        )}

        <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 14 }}>
          Watch this video completely and share your feedback.
        </p>

        {/* Step 1 */}
        <div style={{
          borderRadius: 14, padding: 14, marginBottom: 10,
          display: "flex", alignItems: "center", gap: 12,
          background: watched ? "#ecfdf5" : "#fffbf5",
          border: watched ? "1px solid #a7f3d0" : "1px solid #fde68a",
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10, flexShrink: 0,
            background: watched ? "#10b981" : "#e2dfd8",
            color: watched ? "white" : "#7c7a73",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700,
          }}>{watched ? "✓" : "1"}</div>
          <div style={{ flex: 1, fontSize: 13, fontWeight: 600, color: watched ? "#065f46" : "#1a1a1a" }}>
            {watched ? "Video marked as watched" : "Watch the full video"}
          </div>
          {!watched && (
            <button onClick={() => setWatched(true)} style={{
              fontSize: 12, fontWeight: 700, padding: "6px 12px",
              borderRadius: 8, border: "none", cursor: "pointer",
              background: "#3b82f6", color: "white",
            }}>Mark Watched</button>
          )}
        </div>

        {/* Step 2 */}
        <div style={{
          borderRadius: 14, padding: 14, marginBottom: 14,
          background: !watched ? "#f8f7f4" : stars > 0 ? "#ecfdf5" : "#fffbf5",
          border: !watched ? "1px solid #e8e5e0" : stars > 0 ? "1px solid #a7f3d0" : "1px solid #fde68a",
          opacity: !watched ? 0.55 : 1, transition: "opacity 0.3s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: watched ? 10 : 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10, flexShrink: 0,
              background: stars > 0 ? "#10b981" : watched ? "#f59e0b" : "#e2dfd8",
              color: watched || stars > 0 ? "white" : "#7c7a73",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700,
            }}>{stars > 0 ? "✓" : "2"}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: stars > 0 ? "#065f46" : "#92400e" }}>
              Rate the video
            </div>
          </div>
          {watched && (
            <>
              <StarPicker value={stars} onChange={setStars} />
              {stars > 0 && (
                <p style={{ fontSize: 13, fontWeight: 600, color: "#b45309", marginTop: 4 }}>
                  {STAR_LABELS[stars]}
                </p>
              )}
            </>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={!canSubmit || loading} style={{
          width: "100%", padding: 15, border: "none", borderRadius: 14,
          fontSize: 14, fontWeight: 700,
          cursor: canSubmit && !loading ? "pointer" : "not-allowed",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.2s",
          background: canSubmit ? "linear-gradient(135deg,#3b82f6,#6366f1)" : "#f1f0ed",
          color: canSubmit ? "white" : "#b0aaa2",
          boxShadow: canSubmit ? "0 6px 20px rgba(99,102,241,0.35)" : "none",
        }}>
          ✓ {loading ? "Submitting..." : canSubmit ? `Submit & Earn Rs ${task.earning}` : "Complete steps above"}
        </button>
      </div>
    </div>
  );
};

// ── Link Task ─────────────────────────────────────────────────
// ── Link Task ─────────────────────────────────────────────────
const LinkTask = ({ task, index, onComplete }) => {
  const [linkOpened, setLinkOpened] = useState(false);
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!linkOpened || stars === 0) return;
    setLoading(true);
    await onComplete(task._id || task.id, stars);
    setDone(true);
    setLoading(false);
  };

  if (task.completed || done) {
    return <CompletedCard task={{ ...task, userRating: task.userRating || stars }} />;
  }

  const canSubmit = linkOpened && stars > 0;

  return (
    <div style={{ background: "#fff", border: "1px solid #e8e5e0", borderRadius: 22, overflow: "hidden" }}>
      <div style={{ height: 3, background: "linear-gradient(90deg,#10b981,#059669)" }} />
      <div style={{ padding: 18 }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 22, height: 22, borderRadius: "50%", background: "#f0fdf4",
              color: "#059669", fontSize: 11, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{index + 1}</span>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              fontSize: 12, fontWeight: 600, padding: "5px 11px",
              borderRadius: 99, background: "#f0fdf4", color: "#059669",
            }}>🔗 Explore Task</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a1a" }}>+Rs {task.earning}</span>
        </div>

        {/* Title */}
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>{task.title}</div>

        {/* Step 1 — Image click karne pe URL open */}
        {task.productImage ? (
          <a
            href={task.link}
            target="_blank"
            rel="noreferrer"
            onClick={() => setTimeout(() => setLinkOpened(true), 500)}
            style={{ display: "block", textDecoration: "none", marginBottom: 14 }}
          >
            <div style={{
              width: "100%", aspectRatio: "4/3", borderRadius: 14, overflow: "hidden",
              background: "#f1eeea", position: "relative", cursor: "pointer",
            }}>
              <img src={task.productImage} alt={task.title} loading="lazy" style={{
                width: "100%", height: "100%", objectFit: "cover", display: "block",
              }} />
              <div style={{
                position: "absolute", inset: 0,
                background: linkOpened ? "rgba(16,185,129,0.15)" : "rgba(0,0,0,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {linkOpened ? (
                  <div style={{
                    background: "#10b981", color: "white", borderRadius: 99,
                    padding: "8px 16px", fontSize: 13, fontWeight: 700,
                  }}>✓ Link Opened</div>
                ) : (
                  <div style={{
                    background: "rgba(0,0,0,0.6)", color: "white", borderRadius: 99,
                    padding: "8px 16px", fontSize: 13, fontWeight: 700,
                  }}>👆 Tap to Open</div>
                )}
              </div>
            </div>
          </a>
        ) : (
          <a
            href={task.link}
            target="_blank"
            rel="noreferrer"
            onClick={() => setTimeout(() => setLinkOpened(true), 500)}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              background: linkOpened ? "#ecfdf5" : "#16a34a",
              color: linkOpened ? "#10b981" : "white",
              borderRadius: 14, padding: "14px",
              fontSize: 14, fontWeight: 700, textDecoration: "none",
              marginBottom: 14, border: linkOpened ? "1px solid #a7f3d0" : "none",
            }}
          >
            {linkOpened ? "✓ Link Opened" : "🔗 Tap to Open Link"}
          </a>
        )}

        {/* Step 2 — Rate */}
        <div style={{
          borderRadius: 14, padding: 14, marginBottom: 14,
          background: !linkOpened ? "#f8f7f4" : stars > 0 ? "#ecfdf5" : "#fffbf5",
          border: !linkOpened ? "1px solid #e8e5e0" : stars > 0 ? "1px solid #a7f3d0" : "1px solid #fde68a",
          opacity: !linkOpened ? 0.55 : 1, transition: "opacity 0.3s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: linkOpened ? 10 : 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10, flexShrink: 0,
              background: stars > 0 ? "#10b981" : linkOpened ? "#f59e0b" : "#e2dfd8",
              color: linkOpened || stars > 0 ? "white" : "#7c7a73",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700,
            }}>{stars > 0 ? "✓" : "2"}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: stars > 0 ? "#065f46" : "#92400e" }}>
              Rate your experience
            </div>
          </div>
          {linkOpened && (
            <>
              <StarPicker value={stars} onChange={setStars} />
              {stars > 0 && (
                <p style={{ fontSize: 13, fontWeight: 600, color: "#b45309", marginTop: 4 }}>
                  {STAR_LABELS[stars]}
                </p>
              )}
            </>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={!canSubmit || loading} style={{
          width: "100%", padding: 15, border: "none", borderRadius: 14,
          fontSize: 14, fontWeight: 700,
          cursor: canSubmit && !loading ? "pointer" : "not-allowed",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.2s",
          background: canSubmit ? "linear-gradient(135deg,#10b981,#059669)" : "#f1f0ed",
          color: canSubmit ? "white" : "#b0aaa2",
          boxShadow: canSubmit ? "0 6px 20px rgba(16,185,129,0.35)" : "none",
        }}>
          🔗 {loading ? "Submitting..." : canSubmit ? `Submit & Earn Rs ${task.earning}` : "Complete steps above"}
        </button>
      </div>
    </div>
  );
};

// ── Main Tasks ────────────────────────────────────────────────
const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [dayInfo, setDayInfo] = useState(null);
  const [packageName, setPackageName] = useState("");
  const [packageLevel, setPackageLevel] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const [tasksRes, dashRes] = await Promise.all([
          api.get("/tasks/my-tasks"),
          api.get("/user/dashboard"),
        ]);

        setTasks(tasksRes.data.data || []);
        setDayInfo(tasksRes.data.dayInfo || null);

        if (dashRes.data.data) {
          setPackageName(dashRes.data.data.packageName || "No Package");
          setPackageLevel(dashRes.data.data.level || 0);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to submit task");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleComplete = async (id, stars) => {
    try {
      const res = await api.post(`/tasks/${id}/complete`, { stars });
      setTasks(prev => prev.map(t =>
        (t._id === id || t.id === id) ? { ...t, completed: true, userRating: stars } : t
      ));
      // If day completed — refresh to show next day
      if (res.data.data?.dayCompleted) {
        setTimeout(async () => {
          const r = await api.get("/tasks/my-tasks");
          setTasks(r.data.data || []);
          setDayInfo(r.data.dayInfo || null);
        }, 1500);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit task");
    }
  };

  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const totalEarned = tasks.filter(t => t.completed).reduce((s, t) => s + t.earning, 0);
  const pendingEarning = tasks.filter(t => !t.completed).reduce((s, t) => s + t.earning, 0);
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f7f4" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", padding: "20px 16px 40px", display: "flex", flexDirection: "column", gap: 16 }}>
          <Skeleton height={160} borderRadius={24} baseColor="#FFE8D6" highlightColor="#FFD0B5" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {[1, 2, 3].map(i => <Skeleton key={i} height={64} borderRadius={12} />)}
          </div>
          {[1, 2, 3].map(i => <Skeleton key={i} height={320} borderRadius={22} />)}
        </div>
      </div>
    );
  }

  // No package
  if (!packageName || packageName === "No Package") {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f7f4", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div style={{ textAlign: "center", maxWidth: 300 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#1a1a1a", marginBottom: 8 }}>No Package Active</div>
          <div style={{ fontSize: 14, color: "#64748b" }}>Please purchase a package from Rewards to start completing tasks.</div>
        </div>
      </div>
    );
  }

  // All tasks completed across all days
  if (dayInfo?.allCompleted && total === 0) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f7f4", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
        <div style={{
          background: "linear-gradient(135deg,#10b981,#0d9488)",
          borderRadius: 24, padding: 32, textAlign: "center", color: "white", maxWidth: 340,
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div>
          <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>All Days Completed!</div>
          <div style={{ fontSize: 14, opacity: 0.85 }}>
            You have completed all {dayInfo.totalDays} days of tasks for this package. Great work!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#f8f7f4",
      fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <ImageModal src={modalImage} onClose={() => setModalImage(null)} />

      <div style={{ maxWidth: 520, margin: "0 auto", padding: "20px 16px 40px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ── Header Card ── */}
        <div style={{
          background: "linear-gradient(#FF6B00,#FF8C00)",
          borderRadius: 24, padding: 24, color: "white",
          position: "relative", overflow: "hidden",
        }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, background: "rgba(255,255,255,0.08)", borderRadius: "50%" }} />
          <div style={{ position: "absolute", bottom: -60, left: 30, width: 120, height: 120, background: "rgba(255,255,255,0.05)", borderRadius: "50%" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative", zIndex: 1 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.7, marginBottom: 4 }}>
                Task Room
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{packageName}</div>
              <div style={{ fontSize: 13, opacity: 0.65, marginTop: 4 }}>
                Level {packageLevel}
                {dayInfo && ` · Day ${dayInfo.currentDay} of ${dayInfo.totalDays}`}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, opacity: 0.65 }}>Pending Earn</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>Rs {pendingEarning}</div>
            </div>
          </div>

          {/* Day Progress Bar */}
          {dayInfo && dayInfo.totalDays > 0 && (
            <div style={{ marginTop: 14, position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, opacity: 0.75, marginBottom: 6 }}>
                <span>Day Progress: {dayInfo.completedDays?.length || 0} / {dayInfo.totalDays} days done</span>
                <span>{Math.round(((dayInfo.completedDays?.length || 0) / dayInfo.totalDays) * 100)}%</span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.2)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: 99, background: "rgba(255,255,255,0.8)",
                  width: `${Math.round(((dayInfo.completedDays?.length || 0) / dayInfo.totalDays) * 100)}%`,
                  transition: "width 0.7s ease",
                }} />
              </div>
            </div>
          )}

          {/* Today's task progress */}
          <div style={{ marginTop: 10, position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
              <span>{completed} of {total} today</span>
              <span>{pct}%</span>
            </div>
            <div style={{ height: 6, background: "rgba(255,255,255,0.2)", borderRadius: 99, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${pct}%`, background: "white", borderRadius: 99,
                transition: "width 0.7s cubic-bezier(0.4,0,0.2,1)",
              }} />
            </div>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {[
            { icon: "⏳", label: "Remaining", value: total - completed, color: "#ef4444", bg: "#fff0ee" },
            { icon: "✅", label: "Done", value: completed, color: "#10b981", bg: "#ecfdf5" },
            { icon: "💰", label: "Earned", value: `Rs ${totalEarned}`, color: "#7c3aed", bg: "#f5f3ff" },
          ].map(s => (
            <div key={s.label} style={{
              background: "#fff", border: "1px solid #e8e5e0", borderRadius: 12,
              padding: "14px 12px", display: "flex", alignItems: "center", gap: 10,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, background: s.bg,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, flexShrink: 0,
              }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: 11, color: "#64748b", fontWeight: 500 }}>{s.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: s.color }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Task List ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tasks.map((task, i) =>
            task.type === "Rating" ? (
              <RatingTask key={task._id || task.id} task={task} index={i} onComplete={handleComplete} onImageOpen={setModalImage} />
            ) : task.type === "Video" ? (
              <VideoTask key={task._id || task.id} task={task} index={i} onComplete={handleComplete} />
            ) : (
              <LinkTask key={task._id || task.id} task={task} index={i} onComplete={handleComplete} />
            )
          )}
        </div>

        {/* ── Today All Done Banner ── */}
        {total > 0 && completed === total && !dayInfo?.allCompleted && (
          <div style={{
            background: "linear-gradient(135deg,#10b981,#0d9488)",
            borderRadius: 20, padding: 24, textAlign: "center", color: "white",
          }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🎉</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Day {dayInfo?.currentDay} Complete!</div>
            <div style={{ fontSize: 14, opacity: 0.85 }}>
              Rs {totalEarned} added to your balance. Come back tomorrow for Day {(dayInfo?.currentDay || 0) + 1} tasks!
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Tasks;