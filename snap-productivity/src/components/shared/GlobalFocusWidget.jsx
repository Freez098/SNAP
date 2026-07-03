"use client";

import { useEffect, useRef } from "react";
import { useFocusStore } from "@/store/focus-store";
import { useModelStore } from "@/store/model-store";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";
import {
  Brain, Coffee, AlertTriangle, Trophy, Play, Pause, Square,
  Volume2, VolumeX, X, Minimize2, Sparkles, Target, Zap
} from "lucide-react";

const MOOD_CONFIG = {
  Focused:  { color: "#a855f7", bg: "rgba(168,85,247,0.12)",  icon: Brain,         label: "Fokus" },
  Warning:  { color: "#f43f5e", bg: "rgba(244,63,94,0.12)",   icon: AlertTriangle, label: "Peringatan" },
  Proud:    { color: "#10b981", bg: "rgba(16,185,129,0.12)",  icon: Trophy,        label: "Bangga" },
  Relaxed:  { color: "#3b82f6", bg: "rgba(59,130,246,0.12)",   icon: Coffee,        label: "Istirahat" },
};

const SOUND_TRACKS = {
  "None": "",
  "Lofi Study Beats": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "Synthwave Deep Focus": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "Rain & Nature": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
};

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function GlobalFocusWidget() {
  const { modelId } = useModelStore();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const {
    showFloatingWidget, toggleFloatingWidget,
    state, timeLeft, duration, taskName, modeType,
    distractionCount, sessionCoins, companion, aiLoading,
    soundName, soundPlaying, setSoundName, setSoundPlaying,
    startSession, pauseSession, stopSession, startBreak,
    pendingTasks, selectedTaskId, selectedTaskType, setSelectedTask, fetchInitialData
  } = useFocusStore();

  const audioRef = useRef(null);

  // Fetch initial data on mount of the widget
  useEffect(() => {
    if (showFloatingWidget) {
      fetchInitialData();
    }
  }, [showFloatingWidget, fetchInitialData]);

  // Sync audio play state
  useEffect(() => {
    if (!audioRef.current) return;
    if (soundPlaying && soundName !== "None" && SOUND_TRACKS[soundName]) {
      audioRef.current.src = SOUND_TRACKS[soundName];
      audioRef.current.play().catch(e => console.log("Audio play blocked:", e));
    } else {
      audioRef.current.pause();
    }
  }, [soundPlaying, soundName]);

  // Distraction detection (tab switch) globally
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && state === "IN_PROGRESS") {
        pauseSession(modelId);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [state, modelId, pauseSession]);

  if (!showFloatingWidget) return null;

  const progress = state === "IDLE" ? 0 : Math.round(((duration - timeLeft) / duration) * 100);
  const isRunning = state === "IN_PROGRESS";
  const isDistracted = state === "DISTRACTED";
  const isCompleted = state === "COMPLETED_FOCUS";
  const isBreak = state === "BREAK_TIME";
  const isActive = isRunning || isDistracted || isCompleted || isBreak;

  const mood = companion?.ai_companion?.mood || (isCompleted ? "Proud" : isDistracted ? "Warning" : isBreak ? "Relaxed" : "Focused");
  const moodCfg = MOOD_CONFIG[mood] || MOOD_CONFIG.Focused;
  const MoodIcon = moodCfg.icon;

  const timerColor = isCompleted ? "#10b981" : isDistracted ? "#f43f5e" : isBreak ? "#3b82f6" : "#a855f7"; // Magenta/Purple as in picture
  const potentialCoins = 25 + (distractionCount === 0 && isActive ? 10 : 0) - (distractionCount * 5);

  const handleAudioToggle = () => {
    if (soundName === "None") {
      setSoundName("Synthwave Deep Focus");
      setSoundPlaying(true);
    } else {
      setSoundPlaying(!soundPlaying);
    }
  };

  const handleTrackChange = (e) => {
    const name = e.target.value;
    setSoundName(name);
    setSoundPlaying(name !== "None");
  };

  return (
    <div style={{
      position: "fixed",
      bottom: "24px",
      right: "24px",
      width: "480px",
      borderRadius: "20px",
      background: "rgba(10, 10, 20, 0.82)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      boxShadow: "0 20px 50px rgba(0, 0, 0, 0.5)",
      color: "#fff",
      zIndex: 9999,
      padding: "20px",
      fontFamily: "var(--font-sans), sans-serif",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      animation: "fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
    }}>
      {/* Hidden Audio element */}
      <audio ref={audioRef} loop />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "8px",
            background: "linear-gradient(135deg, #a855f7, #6366f1)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Zap size={14} color="#fff" fill="white" />
          </div>
          <span style={{ fontSize: "14px", fontWeight: 700, letterSpacing: "-0.01em" }}>
            SNAP Focus: AI Pomodoro Engine
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button 
            onClick={toggleFloatingWidget}
            style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", padding: "4px", borderRadius: "6px" }}
            className="hover:text-white hover:bg-white/5"
          >
            <Minimize2 size={16} />
          </button>
          <button 
            onClick={toggleFloatingWidget}
            style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", padding: "4px", borderRadius: "6px" }}
            className="hover:text-white hover:bg-white/5"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Content Area (Split into Left/Right like the picture) */}
      <div style={{ display: "grid", gridTemplateColumns: "190px 1fr", gap: "16px" }}>
        
        {/* Left Panel: Timer & Controls */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
          
          {/* Dropdown Mode Selector */}
          <div style={{ width: "100%", position: "relative" }}>
            <div style={{
              fontSize: "11px", fontWeight: 700, padding: "6px 12px",
              borderRadius: "10px", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)",
              display: "flex", alignItems: "center", gap: "6px", justifyContent: "center"
            }}>
              <Sparkles size={12} color="#a855f7" />
              <span>{modeType === "TASK_BOUND" ? "Sesi Fokus Tugas" : "Sesi Fokus Umum"}</span>
            </div>
          </div>

          {/* Task Title / Dropdown */}
          <div style={{ width: "100%" }}>
            {modeType === "TASK_BOUND" && !isActive ? (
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
                  width: "100%", padding: "6px 10px", borderRadius: "10px",
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                  color: "var(--text-primary)", fontSize: "12px",
                  outline: "none", boxSizing: "border-box",
                  cursor: "pointer", maxWidth: "180px"
                }}
              >
                <option value="" style={{ background: "#0a0a14" }}>-- Pilih Tugas --</option>
                {pendingTasks.map(t => (
                  <option key={t.id} value={`${t.type}:${t.rawId}`} style={{ background: "#0a0a14" }}>
                    {t.title.length > 28 ? t.title.substring(0, 28) + "..." : t.title}
                  </option>
                ))}
              </select>
            ) : (
              <p style={{
                fontSize: "13px", fontWeight: 700, color: "var(--text-primary)",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                margin: 0, padding: "2px 0", textAlign: "center"
              }}>
                {taskName.trim() || "General Focus Session"}
              </p>
            )}
          </div>

          {/* Circle Timer */}
          <div style={{ position: "relative", width: "130px", height: "130px" }}>
            <svg width="130" height="130" viewBox="0 0 130 130" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="65" cy="65" r="55" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="6" />
              <circle
                cx="65" cy="65" r="55" fill="none"
                stroke={timerColor} strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 55}`}
                strokeDashoffset={`${((100 - progress) / 100) * (2 * Math.PI * 55)}`}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 6px ${timerColor}60)`, transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            }}>
              <span className="font-display" style={{ fontSize: "24px", fontWeight: 950, color: "#fff", letterSpacing: "-0.01em" }}>
                {formatTime(timeLeft)}
              </span>
              <span style={{ fontSize: "9px", color: "rgba(255,255,255,0.4)", fontWeight: 700, marginTop: "2px", textTransform: "uppercase" }}>
                {isCompleted ? "Selesai" : isBreak ? "Istirahat" : isDistracted ? "PAUSE" : isRunning ? "Fokus" : "Siap"}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", gap: "8px", width: "100%" }}>
            {!isActive ? (
              <button
                onClick={() => startSession(modelId)}
                style={{
                  flex: 1, padding: "8px", borderRadius: "10px", cursor: "pointer",
                  background: "linear-gradient(135deg, #a855f7, #6366f1)",
                  border: "none", color: "#fff", fontSize: "12px", fontWeight: 800,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px"
                }}
              >
                <Play size={12} fill="white" /> Mulai
              </button>
            ) : (
              <>
                {!isCompleted && !isBreak && (
                  <button
                    onClick={() => pauseSession(modelId)}
                    style={{
                      flex: 1, padding: "8px", borderRadius: "10px", cursor: "pointer",
                      background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                      color: isDistracted ? "#10b981" : "#f43f5e", fontSize: "11px", fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "4px"
                    }}
                  >
                    {isDistracted ? <Play size={12} /> : <Pause size={12} />}
                    {isDistracted ? "Lanjut" : "JEDA"}
                  </button>
                )}
                {isCompleted && !isBreak && (
                  <button
                    onClick={() => startBreak(modelId)}
                    style={{
                      flex: 1, padding: "8px", borderRadius: "10px", cursor: "pointer",
                      background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.25)",
                      color: "#3b82f6", fontSize: "11px", fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "4px"
                    }}
                  >
                    <Coffee size={12} /> Istirahat
                  </button>
                )}
                <button
                  onClick={stopSession}
                  style={{
                    padding: "8px 12px", borderRadius: "10px", cursor: "pointer",
                    background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)",
                    color: "#f43f5e", fontSize: "11px", fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "4px"
                  }}
                >
                  <Square size={10} fill="#f43f5e" /> BERHENTI
                </button>
              </>
            )}
          </div>

        </div>

        {/* Right Panel: AI Companion & Rewards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          
          {/* AI Companion Message */}
          <div style={{
            flex: 1, padding: "12px", borderRadius: "14px",
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
            display: "flex", flexDirection: "column", gap: "6px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <MoodIcon size={13} color={moodCfg.color} />
              <span style={{ fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", color: moodCfg.color }}>
                AI Companion ({moodCfg.label})
              </span>
            </div>
            {aiLoading ? (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "rgba(255,255,255,0.4)", fontSize: "11px" }}>
                <span className="animate-pulse">Mengetik...</span>
              </div>
            ) : companion?.ai_companion?.message ? (
              <p style={{ fontSize: "12px", lineHeight: 1.5, color: "rgba(255,255,255,0.8)", margin: 0, fontWeight: 500 }}>
                "{companion.ai_companion.message}"
              </p>
            ) : (
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", margin: 0 }}>
                Asisten AI Anda siap membimbing sesi belajar ini. Mulai fokus sekarang!
              </p>
            )}
          </div>

          {/* Rewards Panel */}
          <div style={{
            padding: "12px", borderRadius: "14px",
            background: "linear-gradient(135deg, rgba(251,191,36,0.08) 0%, rgba(245,158,11,0.03) 100%)",
            border: "1px solid rgba(251,191,36,0.15)",
            display: "flex", flexDirection: "column", gap: "6px"
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>Poin Berjalan:</span>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#fbbf24" }}>
                +{sessionCoins > 0 ? sessionCoins : (potentialCoins > 0 ? potentialCoins : 0)} SNAP Coins
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>Bonus Beruntun:</span>
              <span style={{ fontSize: "11px", fontWeight: 700, color: distractionCount === 0 ? "#10b981" : "#f43f5e" }}>
                {distractionCount === 0 ? "+10 Koin (Perfect)" : "Hangus"}
              </span>
            </div>
          </div>

          {/* Sound Selector */}
          <div style={{
            display: "flex", alignItems: "center", gap: "8px",
            padding: "6px 10px", borderRadius: "10px",
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <button
              onClick={handleAudioToggle}
              style={{ background: "transparent", border: "none", color: soundPlaying ? "#a855f7" : "rgba(255,255,255,0.4)", cursor: "pointer", display: "flex", alignItems: "center" }}
            >
              {soundPlaying ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <select
              value={soundName}
              onChange={handleTrackChange}
              style={{
                flex: 1, background: "transparent", border: "none",
                color: "rgba(255,255,255,0.8)", fontSize: "11px", fontWeight: 700,
                outline: "none", cursor: "pointer"
              }}
            >
              <option value="None" style={{ background: "#0a0a14" }}>Silent Focus</option>
              <option value="Lofi Study Beats" style={{ background: "#0a0a14" }}>Lofi Study Beats</option>
              <option value="Synthwave Deep Focus" style={{ background: "#0a0a14" }}>Synthwave Deep Focus</option>
              <option value="Rain & Nature" style={{ background: "#0a0a14" }}>Rain & Nature</option>
            </select>
          </div>

        </div>

      </div>
    </div>
  );
}
