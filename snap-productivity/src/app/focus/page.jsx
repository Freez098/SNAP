"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/shared/Topbar";
import { useModelStore } from "@/store/model-store";
import { useFocusStore } from "@/store/focus-store";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";
import {
  Timer, Play, Pause, Square, RotateCcw, Zap, Target, Brain,
  Coffee, AlertTriangle, CheckCircle2, Sparkles,
  Trophy, Loader2, X, BarChart3, Pen,
} from "lucide-react";

// ── Constants ──────────────────────────────────────────────────────
const DURATION_OPTIONS = [
  { label: "15 min", seconds: 15 * 60 },
  { label: "25 min", seconds: 25 * 60 },
  { label: "45 min", seconds: 45 * 60 },
  { label: "60 min", seconds: 60 * 60 },
];

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatDuration(secs) {
  if (secs < 60) return `${secs}d`;
  return `${Math.floor(secs / 60)}m ${secs % 60}s`;
}

// ── Mood Config ────────────────────────────────────────────────────
const MOOD_CONFIG = {
  Focused:  { color: "#a855f7", bg: "rgba(168,85,247,0.12)",  icon: Brain,         label: "Fokus" },
  Warning:  { color: "#f43f5e", bg: "rgba(244,63,94,0.12)",   icon: AlertTriangle, label: "Peringatan" },
  Proud:    { color: "#10b981", bg: "rgba(16,185,129,0.12)",  icon: Trophy,        label: "Bangga" },
  Relaxed:  { color: "#3b82f6", bg: "rgba(59,130,246,0.12)",   icon: Coffee,        label: "Istirahat" },
};

// ── SVG Progress Ring ──────────────────────────────────────────────
function ProgressRing({ progress, color, size = 220, children }) {
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const dash = ((100 - progress) / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={10}
          strokeDasharray={`${circ - dash} ${dash}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}80)`, transition: "stroke-dasharray 1s linear" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        {children}
      </div>
    </div>
  );
}

// ── History Card ───────────────────────────────────────────────────
function SessionHistoryCard({ session }) {
  const fmt = new Date(session.completedAt).toLocaleString("id-ID", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 14px", borderRadius: 12,
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.07)",
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: session.coinsEarned > 0 ? "rgba(16,185,129,0.15)" : "rgba(244,63,94,0.1)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {session.coinsEarned > 0 ? <CheckCircle2 size={16} color="#10b981" /> : <X size={16} color="#f43f5e" />}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {session.taskName}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-faint)" }}>
          {fmt} · {formatDuration(session.durationSeconds)} · {session.distractionCount} gangguan
        </p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <Zap size={12} color="#fbbf24" />
        <span style={{ fontSize: 12, fontWeight: 800, color: "#fbbf24" }}>+{session.coinsEarned}</span>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────
export default function FocusPage() {
  const { modelId } = useModelStore();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const {
    state, timeLeft, duration, taskName, modeType,
    distractionCount, sessionCoins, snapCoins, companion, aiLoading,
    history, setModeType, setTaskName, setDuration,
    startSession, pauseSession, stopSession, startBreak, fetchInitialData,
    pendingTasks, selectedTaskId, selectedTaskType, setSelectedTask
  } = useFocusStore();

  const [toast, setToast] = useState(null);
  const [wallpaper, setWallpaper] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("snap_focus_wallpaper");
      if (saved) setWallpaper(saved);
    } catch {}
  }, []);

  const handleWallpaperUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const result = evt.target.result;
        setWallpaper(result);
        try { localStorage.setItem("snap_focus_wallpaper", result); } catch {}
      };
      reader.readAsDataURL(file);
    }
  };

  // Load initial data and sync with store
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Show toast when coins credited
  useEffect(() => {
    if (state === "COMPLETED_FOCUS" && companion?.economy_rewards?.reward_notification_text) {
      setToast({
        msg: companion.economy_rewards.reward_notification_text,
        color: "#10b981"
      });
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [state, companion]);

  const progress = state === "IDLE" ? 0 : Math.round(((duration - timeLeft) / duration) * 100);
  const isRunning = state === "IN_PROGRESS";
  const isDistracted = state === "DISTRACTED";
  const isCompleted = state === "COMPLETED_FOCUS";
  const isBreak = state === "BREAK_TIME";
  const isActive = isRunning || isDistracted || isCompleted || isBreak;

  const mood = companion?.ai_companion?.mood || (isCompleted ? "Proud" : isDistracted ? "Warning" : isBreak ? "Relaxed" : "Focused");
  const moodCfg = MOOD_CONFIG[mood] || MOOD_CONFIG.Focused;
  const MoodIcon = moodCfg.icon;

  const timerColor = isCompleted ? "#10b981" : isDistracted ? "#f43f5e" : isBreak ? "#3b82f6" : "#a855f7";
  const potentialCoins = 25 + (distractionCount === 0 && isActive ? 10 : 0) - (distractionCount * 5);

  return (
    <div className="page-shell" style={{ position: "relative" }}>
      <input type="file" id="focus-wallpaper-upload" accept="image/*" style={{ display: 'none' }} onChange={handleWallpaperUpload} />
      
      {wallpaper && (
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `url(${wallpaper})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(30px) brightness(0.25)",
          zIndex: 0,
          pointerEvents: "none"
        }} />
      )}

      {/* Wallpaper Edit Button */}
      <button 
        onClick={() => document.getElementById("focus-wallpaper-upload").click()}
        style={{
          position: "absolute", bottom: "24px", right: "24px", zIndex: 10,
          background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "50%", width: "44px", height: "44px",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-secondary)", cursor: "pointer", transition: "all 0.2s",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          backdropFilter: "blur(10px)"
        }}
        title="Ubah Wallpaper Fokus"
        className="hover:scale-110 hover:bg-white/10"
      >
        <Pen size={18} />
      </button>

      <div style={{ position: "relative", zIndex: 10 }}>
        <Topbar
          title="SNAP Focus Engine"
          subtitle="Pomodoro · AI Companion · Reward System"
        />
      </div>
      <div className="page-scroll" style={{ position: "relative", zIndex: 1 }}>
        <div className="page-container page-stack">

          {/* ── Toast ─────────────────────────────────────── */}
          {toast && (
            <div style={{
              position: "fixed", top: 80, right: 24, zIndex: 9999,
              background: "rgba(16,185,129,0.15)", backdropFilter: "blur(20px)",
              border: `1px solid ${toast.color}40`, borderRadius: 14,
              padding: "12px 20px", display: "flex", alignItems: "center", gap: 10,
              animation: "fadeInUp 0.3s ease",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}>
              <Zap size={16} color={toast.color} />
              <span style={{ fontSize: 13, fontWeight: 700, color: toast.color }}>{toast.msg}</span>
            </div>
          )}

          {/* ── TOP ROW: Config + Coins ─────────────────── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 14, alignItems: "start" }}>
            {/* Config Card */}
            <div style={{
              borderRadius: 20, padding: "20px 24px",
              background: "var(--bg-card)", border: "1px solid var(--border-1)",
            }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-faint)", marginBottom: 12 }}>
                Konfigurasi Sesi
              </p>
              {/* Mode Toggle */}
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {[
                  { key: "MANUAL", label: "Manual", icon: Sparkles },
                  { key: "TASK_BOUND", label: "Task Bound", icon: Target },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    disabled={isActive}
                    onClick={() => setModeType(key)}
                    style={{
                      flex: 1, padding: "8px 12px", borderRadius: 10, cursor: isActive ? "not-allowed" : "pointer",
                      border: modeType === key ? `1px solid ${timerColor}60` : "1px solid var(--border-1)",
                      background: modeType === key ? `${timerColor}15` : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      transition: "all 0.2s",
                    }}
                  >
                    <Icon size={13} color={modeType === key ? timerColor : "var(--text-faint)"} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: modeType === key ? timerColor : "var(--text-faint)" }}>
                      {label}
                    </span>
                  </button>
                ))}
              </div>
              {/* Task Name Input / Select */}
              {modeType === "TASK_BOUND" ? (
                <select
                  value={selectedTaskId ? `${selectedTaskType}:${selectedTaskId}` : ""}
                  onChange={e => {
                    const val = e.target.value;
                    if (!val) {
                      setSelectedTask(null, null, "");
                    } else {
                      const [type, id] = val.split(":");
                      const t = pendingTasks.find(x => x.id === `${type.toLowerCase()}-${id}`);
                      setSelectedTask(id, type, t ? t.title.replace(/^[^\]]+\]\s*/, "") : "");
                    }
                  }}
                  disabled={isActive}
                  style={{
                    width: "100%", padding: "9px 14px", borderRadius: 10,
                    background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)",
                    color: "var(--text-primary)", fontSize: 13,
                    outline: "none", boxSizing: "border-box",
                    opacity: isActive ? 0.5 : 1,
                    cursor: isActive ? "not-allowed" : "pointer"
                  }}
                >
                  <option value="" style={{ background: "var(--bg-card)" }}>-- Pilih Tugas Anda --</option>
                  {pendingTasks.map(t => (
                    <option key={t.id} value={`${t.type}:${t.rawId}`} style={{ background: "var(--bg-card)" }}>
                      {t.title}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={taskName}
                  onChange={e => setTaskName(e.target.value)}
                  disabled={isActive}
                  placeholder="Nama sesi bebas (opsional)"
                  style={{
                    width: "100%", padding: "9px 14px", borderRadius: 10,
                    background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)",
                    color: "var(--text-primary)", fontSize: 13,
                    outline: "none", boxSizing: "border-box",
                    opacity: isActive ? 0.5 : 1,
                  }}
                />
              )}
              {/* Duration Options */}
              <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
                {DURATION_OPTIONS.map(opt => (
                  <button
                    key={opt.seconds}
                    disabled={isActive}
                    onClick={() => setDuration(opt.seconds)}
                    style={{
                      padding: "5px 12px", borderRadius: 99, cursor: isActive ? "not-allowed" : "pointer",
                      border: duration === opt.seconds ? `1px solid ${timerColor}60` : "1px solid var(--border-1)",
                      background: duration === opt.seconds ? `${timerColor}15` : "transparent",
                      fontSize: 11, fontWeight: 700,
                      color: duration === opt.seconds ? timerColor : "var(--text-faint)",
                      transition: "all 0.2s",
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coins Card */}
            <div style={{
              borderRadius: 20, padding: "20px 24px", minWidth: 150,
              background: "linear-gradient(135deg, rgba(251,191,36,0.12) 0%, rgba(245,158,11,0.06) 100%)",
              border: "1px solid rgba(251,191,36,0.25)",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center",
            }}>
              <Zap size={28} color="#fbbf24" style={{ filter: "drop-shadow(0 0 8px #fbbf2470)" }} />
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-faint)" }}>
                SNAP Coins
              </p>
              <p className="font-display" style={{ fontSize: 32, fontWeight: 900, color: "#fbbf24", lineHeight: 1 }}>
                {snapCoins}
              </p>
              {isActive && (
                <div style={{ fontSize: 11, fontWeight: 700, color: potentialCoins > 0 ? "#10b981" : "#f43f5e" }}>
                  {potentialCoins > 0 ? `+${potentialCoins}` : potentialCoins} potensial
                </div>
              )}
            </div>
          </div>

          {/* ── MAIN TIMER + AI COMPANION ──────────────────── */}
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 20, alignItems: "center" }}>

            {/* Timer Ring */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <ProgressRing progress={progress} color={timerColor} size={220}>
                <div style={{ textAlign: "center" }}>
                  {isCompleted ? (
                    <CheckCircle2 size={36} color="#10b981" style={{ margin: "0 auto 4px" }} />
                  ) : isBreak ? (
                    <Coffee size={36} color="#3b82f6" style={{ margin: "0 auto 4px" }} />
                  ) : (
                    <Timer size={28} color={timerColor} style={{ margin: "0 auto 4px", opacity: 0.8 }} />
                  )}
                  <p className="font-display" style={{ fontSize: 36, fontWeight: 900, color: timerColor, letterSpacing: "-0.02em", lineHeight: 1 }}>
                    {formatTime(timeLeft)}
                  </p>
                  <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 4, fontWeight: 600 }}>
                    {isCompleted ? "Selesai! 🎉" : isBreak ? "Istirahat" : isDistracted ? "PAUSE" : isRunning ? "Fokus..." : "Siap"}
                  </p>
                  {distractionCount > 0 && (
                    <div style={{ marginTop: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                      <AlertTriangle size={11} color="#f43f5e" />
                      <span style={{ fontSize: 10, color: "#f43f5e", fontWeight: 700 }}>{distractionCount}x gangguan</span>
                    </div>
                  )}
                </div>
              </ProgressRing>

              {/* Controls */}
              <div style={{ display: "flex", gap: 10 }}>
                {!isActive ? (
                  <button
                    onClick={() => startSession(modelId)}
                    style={{
                      display: "flex", alignItems: "center", gap: 8,
                      padding: "12px 28px", borderRadius: 14, cursor: "pointer",
                      background: "linear-gradient(135deg, #a855f7, #6366f1)",
                      border: "none", color: "#fff", fontSize: 14, fontWeight: 800,
                      boxShadow: "0 4px 20px rgba(168,85,247,0.4)",
                    }}
                  >
                    <Play size={16} fill="white" /> Mulai Fokus
                  </button>
                ) : (
                  <>
                    {!isCompleted && !isBreak && (
                      <button
                        onClick={() => pauseSession(modelId)}
                        style={{
                          padding: "10px 18px", borderRadius: 12, cursor: "pointer",
                          background: isDistracted ? "rgba(16,185,129,0.15)" : "rgba(244,63,94,0.12)",
                          border: isDistracted ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(244,63,94,0.3)",
                          color: isDistracted ? "#10b981" : "#f43f5e",
                          fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6,
                        }}
                      >
                        {isDistracted ? <Play size={14} /> : <Pause size={14} />}
                        {isDistracted ? "Lanjut" : "Pause"}
                      </button>
                    )}
                    {isCompleted && !isBreak && (
                      <button
                        onClick={() => startBreak(modelId)}
                        style={{
                          padding: "10px 18px", borderRadius: 12, cursor: "pointer",
                          background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)",
                          color: "#3b82f6", fontSize: 13, fontWeight: 700,
                          display: "flex", alignItems: "center", gap: 6,
                        }}
                      >
                        <Coffee size={14} /> Istirahat 5 min
                      </button>
                    )}
                    <button
                      onClick={stopSession}
                      style={{
                        padding: "10px 16px", borderRadius: 12, cursor: "pointer",
                        background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)",
                        color: "var(--text-faint)", fontSize: 13, fontWeight: 700,
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                    >
                      <RotateCcw size={14} /> Reset
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* AI Companion Panel */}
            <div style={{
              borderRadius: 20, padding: "24px",
              background: "var(--bg-card)", border: "1px solid var(--border-1)",
              minHeight: 260, display: "flex", flexDirection: "column", gap: 16,
              position: "relative", overflow: "hidden",
            }}>
              {/* BG glow */}
              <div style={{
                position: "absolute", top: -40, right: -40, width: 160, height: 160,
                borderRadius: "50%", background: `radial-gradient(circle, ${moodCfg.color}20 0%, transparent 70%)`,
                pointerEvents: "none",
              }} />

              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 14, flexShrink: 0,
                  background: moodCfg.bg, border: `1px solid ${moodCfg.color}40`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <MoodIcon size={20} color={moodCfg.color} />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 800, color: "var(--text-primary)" }}>SNAP Focus Warden</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: moodCfg.color, boxShadow: `0 0 6px ${moodCfg.color}` }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: moodCfg.color }}>{moodCfg.label}</span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div style={{ flex: 1, position: "relative" }}>
                {aiLoading ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-faint)" }}>
                    <Loader2 size={16} className="animate-spin" />
                    <span style={{ fontSize: 13 }}>AI sedang mengetik...</span>
                  </div>
                ) : companion?.ai_companion?.message ? (
                  <div style={{
                    padding: "14px 16px", borderRadius: 14,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}>
                    <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--text-secondary)", fontWeight: 500 }}>
                      "{companion.ai_companion.message}"
                    </p>
                  </div>
                ) : (
                  <div style={{
                    padding: "14px 16px", borderRadius: 14,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px dashed rgba(255,255,255,0.1)",
                    display: "flex", flexDirection: "column", alignItems: "center",
                    justifyContent: "center", minHeight: 100, textAlign: "center", gap: 8,
                  }}>
                    <Brain size={28} color="var(--text-faint)" style={{ opacity: 0.4 }} />
                    <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
                      Tekan "Mulai Fokus" untuk mengaktifkan AI companion kamu
                    </p>
                  </div>
                )}
              </div>

              {/* Reward info */}
              {companion?.economy_rewards && companion.economy_rewards.wallet_sync_status !== "PENDING" && (
                <div style={{
                  padding: "10px 14px", borderRadius: 12,
                  background: companion.economy_rewards.coins_credited > 0 ? "rgba(52,211,153,0.1)" : "rgba(244,63,94,0.1)",
                  border: `1px solid ${companion.economy_rewards.coins_credited > 0 ? "rgba(52,211,153,0.25)" : "rgba(244,63,94,0.25)"}`,
                  display: "flex", alignItems: "center", gap: 8,
                }}>
                  <Zap size={14} color={companion.economy_rewards.coins_credited > 0 ? "#10b981" : "#f43f5e"} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: companion.economy_rewards.coins_credited > 0 ? "#10b981" : "#f43f5e" }}>
                    {companion.economy_rewards.reward_notification_text}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ── SESSION HISTORY ────────────────────────────── */}
          {history.length > 0 && (
            <div style={{
              borderRadius: 20, padding: "20px 24px",
              background: "var(--bg-card)", border: "1px solid var(--border-1)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <BarChart3 size={16} color="var(--purple-400)" />
                <p style={{ fontSize: 13, fontWeight: 800 }}>Riwayat Sesi Fokus</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {history.slice(0, 6).map(s => <SessionHistoryCard key={s.id} session={s} />)}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
