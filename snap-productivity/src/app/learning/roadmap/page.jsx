"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Topbar from "@/components/shared/Topbar";
import {
  Plus, Brain, ChevronRight, Loader2, X, BookOpen, Target,
  CheckCircle2, ArrowLeft, Sparkles, TrendingUp, Trash2,
  Map, Flag, Zap, Star, Calendar, ChevronDown, ChevronUp,
  Clock, Rocket, Award, BarChart3, RefreshCw
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

/* ─── Phase Color Palette ─────────────────────────────────── */
const PHASE_COLORS = [
  { color: "#818cf8", glow: "rgba(129,140,248,0.35)", bg: "rgba(129,140,248,0.08)", light: "#c7d2fe" },
  { color: "#34d399", glow: "rgba(52,211,153,0.35)",  bg: "rgba(52,211,153,0.08)",  light: "#6ee7b7" },
  { color: "#fb923c", glow: "rgba(251,146,60,0.35)",  bg: "rgba(251,146,60,0.08)",  light: "#fdba74" },
  { color: "#f472b6", glow: "rgba(244,114,182,0.35)", bg: "rgba(244,114,182,0.08)", light: "#f9a8d4" },
  { color: "#22d3ee", glow: "rgba(34,211,238,0.35)",  bg: "rgba(34,211,238,0.08)",  light: "#67e8f9" },
  { color: "#a78bfa", glow: "rgba(167,139,250,0.35)", bg: "rgba(167,139,250,0.08)", light: "#c4b5fd" },
];

const getPhaseColor = (phaseNum) => PHASE_COLORS[(phaseNum - 1) % PHASE_COLORS.length];

export default function RoadmapPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  /* ─── State ─────────────────────────────────────────────── */
  const [roadmaps, setRoadmaps]           = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [tasks, setTasks]                 = useState([]);
  const [tasksLoading, setTasksLoading]   = useState(false);
  const [generatingAI, setGeneratingAI]   = useState(false);
  const [showModal, setShowModal]         = useState(false);
  const [saving, setSaving]               = useState(false);
  const [newRoadmap, setNewRoadmap]       = useState({ topic: "", goal: "" });
  const [expandedPhases, setExpandedPhases] = useState({});
  const [explainTask, setExplainTask]     = useState(null);
  const [newTaskTitle, setNewTaskTitle]   = useState("");

  /* ─── Data Fetching ──────────────────────────────────────── */
  const fetchRoadmaps = async () => {
    try {
      const res = await fetch("/api/learning/roadmap");
      if (res.ok) {
        const data = await res.json();
        setRoadmaps(data.roadmaps || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchTasks = async (id) => {
    setTasksLoading(true);
    try {
      const res = await fetch(`/api/learning/roadmap?id=${id}`);
      if (res.ok) {
        const data = await res.json();
        const fetched = data.tasks || [];
        setTasks(fetched);
        // Auto-expand first incomplete phase
        const phases = [...new Set(fetched.map(t => t.phase))].sort();
        const firstIncomplete = phases.find(p => fetched.filter(t => t.phase === p).some(t => !t.done));
        setExpandedPhases(firstIncomplete ? { [firstIncomplete]: true } : { [phases[0]]: true });
      }
    } catch (err) { console.error(err); }
    finally { setTasksLoading(false); }
  };

  useEffect(() => { fetchRoadmaps(); }, []);
  useEffect(() => { if (selectedRoadmap) fetchTasks(selectedRoadmap.id); }, [selectedRoadmap]);

  /* ─── Group tasks by phase ───────────────────────────────── */
  const phases = useMemo(() => {
    const map = {};
    tasks.forEach(task => {
      if (!map[task.phase]) {
        map[task.phase] = {
          phase: task.phase,
          phaseTitle: task.phaseTitle || `Phase ${task.phase}`,
          tasks: [],
        };
      }
      map[task.phase].tasks.push(task);
    });
    return Object.values(map).sort((a, b) => a.phase - b.phase);
  }, [tasks]);

  /* ─── Actions ────────────────────────────────────────────── */
  const handleCreateRoadmap = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: newRoadmap.topic, goal: newRoadmap.goal }),
      });
      if (res.ok) {
        const data = await res.json();
        await fetchRoadmaps();
        setShowModal(false);
        setNewRoadmap({ topic: "", goal: "" });
        // Auto-open the new roadmap
        setSelectedRoadmap(data.roadmap);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleGenerateAI = async () => {
    setGeneratingAI(true);
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_ai", roadmapId: selectedRoadmap.id, topic: selectedRoadmap.topic }),
      });
      if (res.ok) {
        await fetchTasks(selectedRoadmap.id);
      }
    } catch (err) { console.error(err); }
    finally { setGeneratingAI(false); }
  };

  const handleDeleteRoadmap = async (e, id) => {
    e.stopPropagation();
    if (!confirm(lang === "ID" ? "Yakin ingin menghapus roadmap ini?" : "Delete this roadmap?")) return;
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchRoadmaps();
    } catch (err) { console.error(err); }
  };

  const toggleTask = async (e, taskId, currentStatus) => {
    e.stopPropagation();
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: !currentStatus } : t));
    try {
      await fetch("/api/learning/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_task", id: taskId, isCompleted: !currentStatus }),
      });
    } catch (err) {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, done: currentStatus } : t));
    }
  };

  const handleExplainTask = async (task) => {
    setExplainTask({ task, explanation: null, loading: true });
    try {
      const res = await fetch("/api/learning/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "explain_task", title: task.title, topic: selectedRoadmap.topic, lang }),
      });
      if (res.ok) {
        const data = await res.json();
        setExplainTask({ task, explanation: data.explanation, loading: false });
      }
    } catch {
      setExplainTask(prev => ({ ...prev, explanation: "Gagal memuat penjelasan. Coba lagi.", loading: false }));
    }
  };

  const togglePhase = (phase) => {
    setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }));
  };

  /* ─── Loading State ──────────────────────────────────────── */
  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg-deep)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <div style={{ position: "relative", width: 60, height: 60 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid rgba(139,92,246,0.2)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "3px solid transparent", borderTopColor: "#7c3aed", animation: "spin 1s linear infinite" }} />
          </div>
          <p style={{ color: "var(--text-faint)", fontSize: 14, fontWeight: 600 }}>Loading Roadmaps...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  /* ─── DETAIL VIEW: Journey Map ───────────────────────────── */
  if (selectedRoadmap) {
    const completedCount = tasks.filter(t => t.done).length;
    const totalCount = tasks.length;
    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
      <main style={{ flex: 1, background: "var(--bg-deep)", overflowY: "auto" }}>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
          @keyframes pulseRing {
            0% { box-shadow: 0 0 0 0 rgba(139,92,246,0.5); }
            70% { box-shadow: 0 0 0 10px rgba(139,92,246,0); }
            100% { box-shadow: 0 0 0 0 rgba(139,92,246,0); }
          }
          @keyframes glowPulse {
            0%, 100% { opacity: 0.6; }
            50% { opacity: 1; }
          }
          @keyframes drawLine {
            from { transform: scaleY(0); }
            to { transform: scaleY(1); }
          }
          @keyframes modalIn {
            from { opacity:0; transform:scale(0.9) translateY(20px); }
            to { opacity:1; transform:scale(1) translateY(0); }
          }
          .step-card:hover { transform: translateX(6px) !important; border-color: rgba(255,255,255,0.15) !important; }
          .phase-expand-btn:hover { background: rgba(255,255,255,0.08) !important; }
        `}</style>

        <Topbar title={selectedRoadmap.topic} subtitle={lang === "ID" ? "Peta Perjalanan" : "Journey Map"} />

        <div style={{ padding: "32px 24px", maxWidth: 900, margin: "0 auto" }}>
          {/* ── Back Button ── */}
          <button
            onClick={() => {
              setSelectedRoadmap(null);
              fetchRoadmaps();
            }}
            style={{
              display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.04)",
              border: "1px solid var(--border-1)", color: "#fff", padding: "10px 18px",
              borderRadius: 12, cursor: "pointer", marginBottom: 32, fontSize: 14, fontWeight: 700,
              transition: "all 0.2s"
            }}
          >
            <ArrowLeft size={16} /> {lang === "ID" ? "Kembali" : "Back"}
          </button>

          {/* ── Header Hero ── */}
          <div style={{
            background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(192,38,211,0.08))",
            border: "1px solid rgba(124,58,237,0.2)", borderRadius: 28, padding: "32px 36px",
            marginBottom: 40, animation: "fadeUp 0.4s ease-out"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 20 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Map size={20} style={{ color: "#a78bfa" }} />
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#a78bfa", letterSpacing: "0.12em" }}>ROADMAP</span>
                </div>
                <h2 style={{ fontSize: 30, fontWeight: 900, color: "#fff", lineHeight: 1.2, marginBottom: 6 }}>
                  {selectedRoadmap.topic}
                </h2>
                {selectedRoadmap.goal && (
                  <p style={{ fontSize: 14, color: "var(--text-faint)", lineHeight: 1.6 }}>
                    🎯 {selectedRoadmap.goal}
                  </p>
                )}
                <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)" }}>
                    <BarChart3 size={14} />
                    <span>{phases.length} {lang === "ID" ? "fase" : "phases"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)" }}>
                    <CheckCircle2 size={14} />
                    <span>{completedCount}/{totalCount} {lang === "ID" ? "selesai" : "done"}</span>
                  </div>
                </div>
              </div>

              {/* Progress Ring */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{ position: "relative", width: 90, height: 90 }}>
                  <svg width="90" height="90" viewBox="0 0 90 90">
                    <circle cx="45" cy="45" r="38" stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
                    <circle
                      cx="45" cy="45" r="38"
                      stroke="url(#ring-grad)" strokeWidth="6" fill="none"
                      strokeDasharray="238.76"
                      strokeDashoffset={238.76 - (238.76 * progress / 100)}
                      strokeLinecap="round"
                      transform="rotate(-90 45 45)"
                      style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
                    />
                    <defs>
                      <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7c3aed" />
                        <stop offset="100%" stopColor="#c026d3" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 20, fontWeight: 900, color: "#fff" }}>{progress}%</span>
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.06em" }}>PROGRESS</span>
              </div>
            </div>

            {/* Progress bar */}
            {totalCount > 0 && (
              <div style={{ marginTop: 24 }}>
                <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", width: `${progress}%`,
                    background: "linear-gradient(90deg, #7c3aed, #c026d3)",
                    boxShadow: "0 0 12px rgba(124,58,237,0.5)",
                    borderRadius: 10,
                    transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)"
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* ── AI Generate / Regenerate ── */}
          {tasks.length === 0 && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 20,
              padding: "60px 32px", border: "2px dashed rgba(139,92,246,0.25)", borderRadius: 28,
              marginBottom: 40, animation: "fadeUp 0.5s ease-out 0.1s both"
            }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Brain size={30} style={{ color: "#a78bfa" }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 8 }}>
                  {lang === "ID" ? "Roadmap belum dibuat" : "Roadmap not yet generated"}
                </h3>
                <p style={{ fontSize: 14, color: "var(--text-faint)", lineHeight: 1.6 }}>
                  {lang === "ID"
                    ? "Biarkan AI membuatkan peta perjalanan lengkap untuk kamu — dari nol hingga mahir"
                    : "Let AI build your complete learning journey — from zero to mastery"
                  }
                </p>
              </div>
              <button
                onClick={handleGenerateAI}
                disabled={generatingAI}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "linear-gradient(135deg, #7c3aed, #c026d3)",
                  border: "none", color: "#fff", padding: "16px 32px", borderRadius: 16,
                  fontSize: 15, fontWeight: 800, cursor: "pointer",
                  boxShadow: "0 16px 32px rgba(124,58,237,0.35)",
                  transition: "all 0.3s", opacity: generatingAI ? 0.7 : 1
                }}
              >
                {generatingAI ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={18} />}
                {generatingAI
                  ? (lang === "ID" ? "AI sedang membangun roadmap..." : "AI is building your roadmap...")
                  : (lang === "ID" ? "✨ Generate dengan AI" : "✨ Generate with AI")
                }
              </button>
            </div>
          )}

          {tasks.length > 0 && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 24 }}>
              <button
                onClick={handleGenerateAI}
                disabled={generatingAI}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.25)",
                  color: "#a78bfa", padding: "10px 18px", borderRadius: 12,
                  fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                  opacity: generatingAI ? 0.7 : 1
                }}
              >
                {generatingAI ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <RefreshCw size={14} />}
                {lang === "ID" ? "Regenerate" : "Regenerate"}
              </button>
            </div>
          )}

          {/* ── Journey Map ── */}
          <div style={{ position: "relative" }}>
            {phases.map((ph, phIdx) => {
              const pc = getPhaseColor(ph.phase);
              const phDone = ph.tasks.filter(t => t.done).length;
              const phTotal = ph.tasks.length;
              const phPct = phTotal > 0 ? Math.round((phDone / phTotal) * 100) : 0;
              const isPhComplete = phDone === phTotal && phTotal > 0;
              const isExpanded = expandedPhases[ph.phase];
              const isLastPhase = phIdx === phases.length - 1;
              const animDelay = `${phIdx * 0.1}s`;

              return (
                <div
                  key={ph.phase}
                  style={{ position: "relative", marginBottom: isLastPhase ? 0 : 0, animation: `fadeUp 0.5s ease-out ${animDelay} both` }}
                >
                  {/* ── Connector Line ── */}
                  {!isLastPhase && (
                    <div style={{
                      position: "absolute",
                      left: 31,
                      top: 72,
                      width: 2,
                      bottom: 0,
                      background: `linear-gradient(180deg, ${pc.color}80, ${getPhaseColor(ph.phase + 1).color}40)`,
                      zIndex: 0,
                      transformOrigin: "top",
                      animation: "drawLine 0.6s ease-out both",
                      animationDelay: animDelay,
                    }} />
                  )}

                  {/* ── Phase Row ── */}
                  <div style={{ display: "flex", gap: "clamp(12px, 4vw, 20px)", alignItems: "flex-start", marginBottom: isExpanded ? 12 : 32 }}>
                    {/* Phase Node */}
                    <div style={{ position: "relative", flexShrink: 0, zIndex: 1 }}>
                      <div style={{
                        width: 64, height: 64, borderRadius: "50%",
                        background: isPhComplete ? `linear-gradient(135deg, #10b981, #059669)` : `linear-gradient(135deg, ${pc.color}, ${pc.color}cc)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: isPhComplete
                          ? "0 0 0 4px rgba(16,185,129,0.2), 0 8px 24px rgba(16,185,129,0.3)"
                          : `0 0 0 4px ${pc.glow}, 0 8px 24px ${pc.glow}`,
                        transition: "all 0.5s",
                        animation: !isPhComplete ? "glowPulse 2.5s ease-in-out infinite" : "none",
                        cursor: "default",
                      }}>
                        {isPhComplete
                          ? <CheckCircle2 size={28} color="#fff" />
                          : <span style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>{ph.phase}</span>
                        }
                      </div>
                    </div>

                    {/* Phase Card */}
                    <button
                      onClick={() => togglePhase(ph.phase)}
                      className="phase-expand-btn"
                      style={{
                        flex: 1, background: "rgba(255,255,255,0.02)",
                        border: `1px solid ${isPhComplete ? "rgba(16,185,129,0.2)" : "var(--border-1)"}`,
                        borderRadius: 20, padding: "18px 22px", cursor: "pointer",
                        textAlign: "left", transition: "all 0.3s",
                        boxShadow: isPhComplete ? "0 4px 16px rgba(16,185,129,0.08)" : "none"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                            <span style={{
                              fontSize: 11, fontWeight: 800, letterSpacing: "0.1em",
                              color: isPhComplete ? "#10b981" : pc.color,
                              background: isPhComplete ? "rgba(16,185,129,0.1)" : pc.bg,
                              padding: "3px 10px", borderRadius: 8
                            }}>
                              {isPhComplete ? "✓ SELESAI" : `FASE ${ph.phase}`}
                            </span>
                            <span style={{ fontSize: 12, color: "var(--text-faint)", fontWeight: 600 }}>
                              {phDone}/{phTotal}
                            </span>
                          </div>
                          <h3 style={{ fontSize: 17, fontWeight: 800, color: "#fff", lineHeight: 1.3 }}>
                            {ph.phaseTitle}
                          </h3>
                          {/* Mini progress bar */}
                          <div style={{ marginTop: 10, height: 4, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden", width: "100%" }}>
                            <div style={{
                              height: "100%", width: `${phPct}%`,
                              background: isPhComplete ? "#10b981" : pc.color,
                              borderRadius: 10,
                              boxShadow: `0 0 8px ${isPhComplete ? "rgba(16,185,129,0.5)" : pc.glow}`,
                              transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)"
                            }} />
                          </div>
                        </div>
                        <div style={{ marginLeft: 16, color: "var(--text-faint)", transition: "transform 0.3s", transform: isExpanded ? "rotate(180deg)" : "none" }}>
                          <ChevronDown size={20} />
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* ── Steps (Branches) ── */}
                  {isExpanded && (
                    <div style={{ marginLeft: "clamp(36px, 12vw, 84px)", marginBottom: 32, display: "flex", flexDirection: "column", gap: 10 }}>
                      {ph.tasks.map((task, tIdx) => {
                        const hasPlannerSync = task.scheduleItems && task.scheduleItems.length > 0;
                        return (
                          <div
                            key={task.id}
                            className="step-card"
                            style={{
                              display: "flex", alignItems: "center", gap: 14,
                              background: task.done ? "rgba(16,185,129,0.04)" : "rgba(255,255,255,0.025)",
                              border: `1px solid ${task.done ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.06)"}`,
                              borderRadius: 14, padding: "14px 18px",
                              cursor: "pointer",
                              transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
                              animation: `fadeUp 0.35s ease-out ${tIdx * 0.06}s both`,
                            }}
                            onClick={() => handleExplainTask(task)}
                          >
                            {/* Step number dot */}
                            <div style={{
                              width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                              background: task.done ? "rgba(16,185,129,0.15)" : pc.bg,
                              border: `2px solid ${task.done ? "#10b981" : pc.color}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 12, fontWeight: 800, color: task.done ? "#10b981" : pc.color,
                            }}>
                              {task.done ? <CheckCircle2 size={14} /> : task.order || (tIdx + 1)}
                            </div>

                            {/* Step text */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{
                                fontSize: 14, fontWeight: 700,
                                color: task.done ? "var(--text-faint)" : "#fff",
                                textDecoration: task.done ? "line-through" : "none",
                                lineHeight: 1.4,
                              }}>
                                {task.title}
                              </p>
                              {task.description && (
                                <p style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 2, lineHeight: 1.4 }}>
                                  {task.description}
                                </p>
                              )}
                              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
                                {task.estimatedDays > 0 && (
                                  <span style={{ fontSize: 11, color: "var(--text-faint)", display: "flex", alignItems: "center", gap: 4 }}>
                                    <Clock size={10} /> ~{task.estimatedDays}d
                                  </span>
                                )}
                                {hasPlannerSync && (
                                  <span style={{
                                    fontSize: 10, fontWeight: 700, color: "#34d399",
                                    background: "rgba(52,211,153,0.1)", padding: "2px 8px",
                                    borderRadius: 6, display: "flex", alignItems: "center", gap: 4
                                  }}>
                                    <Calendar size={10} /> {lang === "ID" ? "Ada di Planner" : "In Planner"}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Toggle button */}
                            <button
                              onClick={(e) => toggleTask(e, task.id, task.done)}
                              style={{
                                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                background: task.done ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.04)",
                                border: `2px solid ${task.done ? "#10b981" : "rgba(255,255,255,0.1)"}`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                cursor: "pointer", transition: "all 0.25s",
                              }}
                            >
                              {task.done
                                ? <CheckCircle2 size={18} color="#10b981" />
                                : <div style={{ width: 14, height: 14, borderRadius: 4, border: "2px solid rgba(255,255,255,0.25)" }} />
                              }
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Finish Flag */}
            {phases.length > 0 && (
              <div style={{
                display: "flex", alignItems: "center", gap: 16, padding: "24px 28px",
                background: progress === 100
                  ? "linear-gradient(135deg, rgba(16,185,129,0.12), rgba(5,150,105,0.08))"
                  : "rgba(255,255,255,0.015)",
                border: `1px solid ${progress === 100 ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.05)"}`,
                borderRadius: 20, marginTop: 8
              }}>
                <div style={{
                  width: 50, height: 50, borderRadius: 16,
                  background: progress === 100 ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.04)",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  {progress === 100 ? <Award size={24} color="#10b981" /> : <Flag size={24} color="var(--text-faint)" />}
                </div>
                <div>
                  <p style={{ fontSize: 16, fontWeight: 800, color: progress === 100 ? "#10b981" : "var(--text-faint)" }}>
                    {progress === 100
                      ? (lang === "ID" ? "🎉 Kamu telah menyelesaikan roadmap ini!" : "🎉 Roadmap complete! You did it!")
                      : (lang === "ID" ? "Tujuan Akhir — Selesaikan semua fase untuk mencapai mastery" : "Final Goal — Complete all phases to achieve mastery")
                    }
                  </p>
                  {selectedRoadmap.goal && (
                    <p style={{ fontSize: 13, color: "var(--text-faint)", marginTop: 2 }}>{selectedRoadmap.goal}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── AI Explain Modal ── */}
        {explainTask && (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
            onClick={() => setExplainTask(null)}
          >
            <div
              onClick={e => e.stopPropagation()}
              style={{
                width: "100%", maxWidth: 580, background: "var(--bg-surface)",
                border: "1px solid var(--border-2)", borderRadius: 28, padding: 32,
                boxShadow: "0 40px 80px rgba(0,0,0,0.7)", animation: "modalIn 0.35s cubic-bezier(0.4,0,0.2,1)",
                display: "flex", flexDirection: "column", maxHeight: "85vh", overflow: "hidden"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, gap: 16 }}>
                <div style={{ display: "flex", gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "1px solid rgba(139,92,246,0.2)" }}>
                    <Brain size={22} style={{ color: "#a78bfa" }} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 18, fontWeight: 900, color: "#fff", lineHeight: 1.3 }}>{explainTask.task.title}</h3>
                    <span style={{ fontSize: 11, color: "#a78bfa", fontWeight: 700, letterSpacing: "0.05em", marginTop: 3, display: "inline-block" }}>AI MENTOR ANALYSIS</span>
                  </div>
                </div>
                <button onClick={() => setExplainTask(null)} style={{ background: "rgba(255,255,255,0.05)", border: "none", borderRadius: 10, color: "var(--text-faint)", padding: 6, cursor: "pointer" }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: "auto", paddingRight: 8 }} className="custom-scrollbar">
                {explainTask.loading ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 0", gap: 16 }}>
                    <Loader2 size={30} style={{ color: "#a78bfa", animation: "spin 1s linear infinite" }} />
                    <p style={{ color: "var(--text-faint)", fontSize: 13 }}>{lang === "ID" ? "AI sedang menganalisis..." : "AI is analyzing..."}</p>
                  </div>
                ) : (
                  <div style={{ fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.85)", whiteSpace: "pre-wrap" }}>
                    {(explainTask.explanation || "").split(/(\*\*.*?\*\*)/g).map((part, i) =>
                      part.startsWith("**") && part.endsWith("**")
                        ? <strong key={i} style={{ color: "#fff", fontWeight: 800 }}>{part.slice(2, -2)}</strong>
                        : <span key={i}>{part}</span>
                    )}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid var(--border-1)", display: "flex", justifyContent: "flex-end" }}>
                <button onClick={() => setExplainTask(null)} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "#fff", padding: "10px 20px", borderRadius: 10, fontWeight: 700, cursor: "pointer", fontSize: 13 }}>
                  {lang === "ID" ? "Tutup" : "Close"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    );
  }

  /* ─── LIST VIEW ──────────────────────────────────────────── */
  return (
    <main style={{ flex: 1, background: "var(--bg-deep)", overflowY: "auto" }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes modalIn { from { opacity:0; transform:scale(0.9) translateY(20px); } to { opacity:1; transform:scale(1) translateY(0); } }
        @keyframes glowPulse { 0%,100% { opacity:0.6; } 50% { opacity:1; } }
        .roadmap-card:hover { transform: translateY(-6px) !important; border-color: rgba(139,92,246,0.35) !important; }
      `}</style>

      <Topbar title={lang === "ID" ? "AI Roadmap" : "AI Roadmap"} subtitle={lang === "ID" ? "Peta perjalanan belajarmu" : "Your learning journey map"} />

      <div style={{ padding: "clamp(16px, 4vw, 36px) clamp(12px, 3vw, 24px)", maxWidth: 1200, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48, flexWrap: "wrap", gap: 20 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Sparkles size={14} style={{ color: "#a78bfa" }} />
              <span style={{ fontSize: 11, fontWeight: 800, color: "#a78bfa", letterSpacing: "0.15em" }}>AI-POWERED ROADMAPS</span>
            </div>
            <h2 style={{ fontSize: 38, fontWeight: 900, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.1 }}>
              {lang === "ID" ? "Perjalanan\nBelajarmu" : "Your Learning\nJourneys"}
            </h2>
            <p style={{ color: "var(--text-faint)", fontSize: 15, marginTop: 6 }}>
              {lang === "ID"
                ? "Gambaran besar ke mana perjalananmu akan membawa — dari titik awal hingga tujuan akhir"
                : "The big picture of where your journey leads — from start to mastery"
              }
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            style={{
              background: "linear-gradient(135deg, #7c3aed, #c026d3)",
              border: "none", borderRadius: 18, color: "#fff",
              padding: "16px 30px", fontWeight: 900, fontSize: 15, cursor: "pointer",
              boxShadow: "0 12px 30px rgba(124,58,237,0.35)", transition: "all 0.3s",
              display: "flex", alignItems: "center", gap: 10
            }}
          >
            <Plus size={18} /> {lang === "ID" ? "Buat Roadmap" : "New Roadmap"}
          </button>
        </div>

        {/* Empty state */}
        {roadmaps.length === 0 && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            padding: "80px 32px", border: "2px dashed rgba(255,255,255,0.06)", borderRadius: 32,
            animation: "fadeUp 0.5s ease-out"
          }}>
            <div style={{ width: 80, height: 80, borderRadius: 24, background: "rgba(139,92,246,0.08)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
              <Map size={36} style={{ color: "#a78bfa" }} />
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 8 }}>
              {lang === "ID" ? "Belum ada roadmap" : "No roadmaps yet"}
            </h3>
            <p style={{ fontSize: 14, color: "var(--text-faint)", textAlign: "center", maxWidth: 400, lineHeight: 1.7 }}>
              {lang === "ID"
                ? "Buat roadmap pertamamu dan biarkan AI memandu perjalanan belajar dari nol hingga mahir"
                : "Create your first roadmap and let AI guide your learning journey from zero to mastery"
              }
            </p>
            <button
              onClick={() => setShowModal(true)}
              style={{
                marginTop: 28, background: "linear-gradient(135deg, #7c3aed, #c026d3)",
                border: "none", borderRadius: 14, color: "#fff",
                padding: "14px 28px", fontWeight: 800, fontSize: 14, cursor: "pointer",
                boxShadow: "0 10px 24px rgba(124,58,237,0.3)"
              }}
            >
              + {lang === "ID" ? "Buat Roadmap Pertama" : "Create First Roadmap"}
            </button>
          </div>
        )}

        {/* Card Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
          {roadmaps.map((roadmap, i) => {
            const completedTasks = roadmap.tasks?.filter(t => t.done).length || 0;
            const totalTasks = roadmap.tasks?.length || 0;
            const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
            const uniquePhases = [...new Set((roadmap.tasks || []).map(t => t.phase))];

            return (
              <div
                key={roadmap.id}
                className="roadmap-card"
                style={{
                  background: "var(--bg-surface)", border: "1px solid var(--border-1)",
                  borderRadius: 28, padding: 28, display: "flex", flexDirection: "column", gap: 22,
                  transition: "all 0.35s cubic-bezier(0.4,0,0.2,1)",
                  animation: `fadeUp ${0.3 + i * 0.08}s ease-out both`,
                  cursor: "default",
                }}
              >
                {/* Card Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <Map size={22} style={{ color: "#a78bfa" }} />
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {progress === 100 ? (
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "4px 10px", borderRadius: 99, display: "flex", alignItems: "center", gap: 4 }}>
                        <CheckCircle2 size={12} /> {lang === "ID" ? "SELESAI" : "DONE"}
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#34d399", background: "rgba(52,211,153,0.1)", padding: "4px 10px", borderRadius: 99, display: "flex", alignItems: "center", gap: 4 }}>
                        <TrendingUp size={12} /> {lang === "ID" ? "AKTIF" : "ACTIVE"}
                      </span>
                    )}
                    <button
                      onClick={(e) => handleDeleteRoadmap(e, roadmap.id)}
                      style={{ padding: 6, borderRadius: 99, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", color: "#fb7185", cursor: "pointer", transition: "all 0.2s" }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Title & goal */}
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 900, color: "#fff", marginBottom: 6, lineHeight: 1.2 }}>{roadmap.topic}</h3>
                  {roadmap.goal && (
                    <p style={{ fontSize: 13, color: "var(--text-faint)", lineHeight: 1.5 }}>🎯 {roadmap.goal}</p>
                  )}
                </div>

                {/* Phase pills */}
                {uniquePhases.length > 0 && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {uniquePhases.map(ph => {
                      const pc = getPhaseColor(ph);
                      const phTasks = (roadmap.tasks || []).filter(t => t.phase === ph);
                      const phDone = phTasks.filter(t => t.done).length;
                      return (
                        <span key={ph} style={{
                          fontSize: 11, fontWeight: 700,
                          color: phDone === phTasks.length ? "#10b981" : pc.color,
                          background: phDone === phTasks.length ? "rgba(16,185,129,0.1)" : pc.bg,
                          padding: "3px 10px", borderRadius: 8
                        }}>
                          {phDone === phTasks.length ? "✓" : ph} Fase {ph}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Progress */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-faint)" }}>
                      {completedTasks}/{totalTasks} {lang === "ID" ? "langkah" : "steps"}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: "#fff" }}>{progress}%</span>
                  </div>
                  <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${progress}%`,
                      background: progress === 100 ? "#10b981" : "linear-gradient(90deg, #7c3aed, #c026d3)",
                      boxShadow: progress === 100 ? "0 0 10px rgba(16,185,129,0.5)" : "0 0 10px rgba(124,58,237,0.4)",
                      borderRadius: 10, transition: "width 1s cubic-bezier(0.4,0,0.2,1)"
                    }} />
                  </div>
                </div>

                <button
                  onClick={() => setSelectedRoadmap(roadmap)}
                  style={{
                    width: "100%", padding: 16, borderRadius: 16,
                    background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)",
                    color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    transition: "all 0.2s"
                  }}
                >
                  {totalTasks === 0
                    ? (lang === "ID" ? "🚀 Generate Roadmap" : "🚀 Generate Roadmap")
                    : (lang === "ID" ? "Lihat Perjalanan" : "View Journey")
                  } <ChevronRight size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Create Roadmap Modal ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{
            width: "100%", maxWidth: 480, background: "var(--bg-surface)",
            border: "1px solid var(--border-2)", borderRadius: 32, padding: 36,
            boxShadow: "0 40px 80px rgba(0,0,0,0.7)", animation: "modalIn 0.35s cubic-bezier(0.4,0,0.2,1)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #7c3aed, #c026d3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Map size={22} color="#fff" />
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 900, color: "#fff" }}>
                  {lang === "ID" ? "Roadmap Baru" : "New Roadmap"}
                </h3>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", borderRadius: 10, color: "var(--text-faint)", padding: 7, cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateRoadmap} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.08em" }}>
                  {lang === "ID" ? "TOPIK / BIDANG" : "TOPIC / FIELD"}
                </label>
                <input
                  required
                  type="text"
                  value={newRoadmap.topic}
                  onChange={e => setNewRoadmap({ ...newRoadmap, topic: e.target.value })}
                  placeholder={lang === "ID" ? "cth: Data Science, Web Development, Bahasa Jepang..." : "e.g. Data Science, Web Development, Japanese..."}
                  style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)",
                    borderRadius: 16, padding: "16px 18px", color: "#fff", outline: "none",
                    fontSize: 15
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.08em" }}>
                  {lang === "ID" ? "TUJUAN AKHIR (Opsional)" : "END GOAL (Optional)"}
                </label>
                <input
                  type="text"
                  value={newRoadmap.goal}
                  onChange={e => setNewRoadmap({ ...newRoadmap, goal: e.target.value })}
                  placeholder={lang === "ID" ? "cth: Menjadi Data Analyst profesional..." : "e.g. Become a professional Data Analyst..."}
                  style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)",
                    borderRadius: 16, padding: "16px 18px", color: "#fff", outline: "none",
                    fontSize: 14
                  }}
                />
              </div>

              <div style={{ padding: "14px 16px", background: "rgba(139,92,246,0.06)", borderRadius: 14, border: "1px solid rgba(139,92,246,0.15)" }}>
                <p style={{ fontSize: 12, color: "#a78bfa", fontWeight: 600, lineHeight: 1.6 }}>
                  💡 {lang === "ID"
                    ? "Setelah dibuat, AI akan membangun peta perjalanan lengkap dengan fase-fase milestone dan langkah-langkah konkrit — dan otomatis tersinkron ke Planner kamu."
                    : "After creation, AI will build a complete journey map with milestone phases and concrete steps — auto-synced to your Planner."
                  }
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "18px", borderRadius: 18, background: "linear-gradient(135deg, #7c3aed, #c026d3)",
                  color: "#fff", border: "none", fontWeight: 900, fontSize: 16, cursor: "pointer",
                  boxShadow: "0 16px 32px rgba(124,58,237,0.35)", transition: "all 0.3s",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  opacity: saving ? 0.7 : 1
                }}
              >
                {saving ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Map size={18} />}
                {saving
                  ? (lang === "ID" ? "Membuat..." : "Creating...")
                  : (lang === "ID" ? "Buat & Generate AI" : "Create & Generate AI")
                }
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
