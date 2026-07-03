"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Topbar from "@/components/shared/Topbar";
import {
  Sparkles, Loader2, CheckCircle2, ChevronLeft, ChevronRight,
  X, Trash2, Calendar, Plus, Clock
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useSearchParams } from "next/navigation";
import { translations } from "@/lib/translations";
import React from "react";

/* ─── helpers ─── */
const toLocalDateString = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
};

const parseCategory = (taskStr) => {
  if (!taskStr) return { category: "Resting", displayTask: "+ Resting", subText: "" };
  const full = taskStr.match(/^\[([^\]]+)\]\s*([^|]+)(?:\|\s*(.*))?$/);
  if (full) return { category: full[1], displayTask: full[2].trim(), subText: full[3] ? full[3].trim() : "" };
  const simple = taskStr.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (simple) return { category: simple[1], displayTask: simple[2].trim(), subText: "" };
  return { category: "Resting", displayTask: taskStr, subText: "" };
};

const CAT_STYLE = {
  "Study Session": { color: "#a78bfa", bg: "rgba(167,139,250,0.10)", border: "rgba(167,139,250,0.30)", dot: "#a78bfa" },
  "Assignment":   { color: "#34d399", bg: "rgba(52,211,153,0.10)",   border: "rgba(52,211,153,0.30)",  dot: "#34d399" },
  "Health":       { color: "#fbbf24", bg: "rgba(251,191,36,0.10)",   border: "rgba(251,191,36,0.30)",  dot: "#fbbf24" },
  "Resting":      { color: "#ef4444", bg: "rgba(239,68,68,0.10)", border: "rgba(239,68,68,0.30)", dot: null },
};

const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_ID = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const MONTHS_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
const DAYS_EN   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DAYS_ID   = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
const DAYS_ZH   = ["日", "一", "二", "三", "四", "五", "六"];
const DEFAULT_HOURS = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00"];
const TOPBAR_HEIGHT = 70; // px — must match Topbar height

export default function MonthlySchedulePage() {
  return (
    <React.Suspense fallback={<div style={{ padding: 40, color: "#fff" }}>Loading schedule...</div>}>
      <MonthlyScheduleContent />
    </React.Suspense>
  );
}

function MonthlyScheduleContent() {
  const searchParams = useSearchParams();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const locale = lang === "ZH" ? "zh-CN" : lang === "EN" ? "en-US" : "id-ID";

  const today    = new Date();
  const todayStr = toLocalDateString(today);

  const [currentYear, setCurrentYear]         = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth]       = useState(today.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(null);
  const [allSchedules, setAllSchedules]       = useState([]);
  const [loading, setLoading]                 = useState(false);

  // AI panel
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [optimizationMode, setMode]   = useState("AI Day Optimizer");
  const [userInputMateri, setMateri]  = useState("");
  const [generating, setGenerating]   = useState(false);

  // Quick-Add
  const [activeSlot, setActiveSlot] = useState(null);
  const [qaTime, setQaTime]         = useState("");
  const [qaTask, setQaTask]         = useState("");
  const [qaCat, setQaCat]           = useState("Study Session");
  const [qaSub, setQaSub]           = useState("");
  const [savingSlot, setSavingSlot] = useState(false);

  // Custom hour add UI
  const [showAddHour, setShowAddHour]   = useState(false);
  const [customHourVal, setCustomHourVal] = useState("18:00");
  const [customHourTask, setCustomHourTask] = useState("");
  const [customHourCat, setCustomHourCat]   = useState("Study Session");
  const [customHourSub, setCustomHourSub]   = useState("");
  const [savingCustom, setSavingCustom]     = useState(false);

  /* ── fetch all schedules ── */
  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/learning/schedule");
      if (res.ok) {
        const d = await res.json();
        setAllSchedules(d.schedules || []);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    const date = searchParams.get("date");
    if (date) {
      setSelectedDateStr(date);
    }
  }, [searchParams]);

  /* ESC closes drawer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { setSelectedDateStr(null); setActiveSlot(null); setShowAiPanel(false); setShowAddHour(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ── calendar grid ── */
  const calendarDays = useMemo(() => {
    const days = [];
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const prevEnd  = new Date(currentYear, currentMonth, 0).getDate();
    const currEnd  = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1, prevEnd - i);
      days.push({ date: d, dateStr: toLocalDateString(d), isCurrentMonth: false, dayNum: d.getDate() });
    }
    for (let i = 1; i <= currEnd; i++) {
      const d = new Date(currentYear, currentMonth, i);
      days.push({ date: d, dateStr: toLocalDateString(d), isCurrentMonth: true, dayNum: i });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      days.push({ date: d, dateStr: toLocalDateString(d), isCurrentMonth: false, dayNum: i });
    }
    return days;
  }, [currentYear, currentMonth]);

  const getDotsForDay = (dateStr) => {
    const s = allSchedules.find(s => toLocalDateString(new Date(s.date)) === dateStr);
    if (!s || !s.items) return [];
    const cats = new Set();
    s.items.forEach(item => {
      const { category, displayTask } = parseCategory(item.task);
      if (category && category !== "Resting" && displayTask !== "+ Resting") cats.add(category);
    });
    return Array.from(cats);
  };

  /* ── selected day data ── */
  const selectedDayData = useMemo(() =>
    allSchedules.find(s => toLocalDateString(new Date(s.date)) === selectedDateStr) || null,
    [selectedDateStr, allSchedules]);

  // Build display items: default 08–17 + any custom slots outside that range
  const displayItems = useMemo(() => {
    const itemMap = {};
    if (selectedDayData) selectedDayData.items.forEach(i => { itemMap[i.time] = i; });

    // collect all times: defaults + any saved items not in default range
    const allTimes = new Set(DEFAULT_HOURS);
    Object.keys(itemMap).forEach(t => allTimes.add(t));
    const sortedTimes = Array.from(allTimes).sort();

    return sortedTimes.map(time => {
      const item = itemMap[time];
      return item
        ? { id: item.id, time, task: item.task, done: item.done, isTemp: false }
        : { id: "temp-" + time, time, task: "[Resting] + Resting", done: false, isTemp: true };
    });
  }, [selectedDayData]);

  const formattedSelectedDate = useMemo(() => {
    if (!selectedDateStr) return "";
    return new Date(selectedDateStr).toLocaleDateString(locale, {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }, [selectedDateStr, locale]);

  /* ── month nav ── */
  const handlePrev = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };
  const handleNext = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  /* ── AI generate ── */
  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!userInputMateri.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/learning/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_daily_ai", selectedDate: selectedDateStr, optimizationMode, userInputMateri }),
      });
      const data = await res.json();
      if (!res.ok) alert("AI Error: " + (data.error || "Unknown"));
      else { setShowAiPanel(false); setMateri(""); fetchAll(); }
    } catch { alert("Connection Error"); }
    finally { setGenerating(false); }
  };

  /* ── Quick Add (existing slot) ── */
  const openQuickAdd = (time, item) => {
    setActiveSlot(activeSlot === time ? null : time);
    setQaTime(time);
    setShowAddHour(false);
    if (item && !item.isTemp) {
      const { category, displayTask, subText } = parseCategory(item.task);
      setQaTask(displayTask); setQaCat(category || "Study Session"); setQaSub(subText || "");
    } else { setQaTask(""); setQaCat("Study Session"); setQaSub(""); }
  };

  const saveQuickSlot = async (e) => {
    e.preventDefault();
    if (!qaTask.trim()) return;
    setSavingSlot(true);
    try {
      const res = await fetch("/api/learning/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_slot", dateStr: selectedDateStr, time: qaTime, originalTime: activeSlot, taskTitle: qaTask, category: qaCat, subText: qaSub }),
      });
      const data = await res.json();
      if (!res.ok) alert("Save Error: " + (data.error || ""));
      else { setActiveSlot(null); fetchAll(); }
    } catch { alert("Connection Error"); }
    finally { setSavingSlot(false); }
  };

  /* ── Custom Hour Save ── */
  const saveCustomHour = async (e) => {
    e.preventDefault();
    if (!customHourTask.trim() || !customHourVal) return;
    // Normalize time to HH:MM
    const timeVal = customHourVal.length === 5 ? customHourVal : customHourVal;
    setSavingCustom(true);
    try {
      const res = await fetch("/api/learning/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_slot", dateStr: selectedDateStr, time: timeVal, taskTitle: customHourTask, category: customHourCat, subText: customHourSub }),
      });
      const data = await res.json();
      if (!res.ok) alert("Save Error: " + (data.error || ""));
      else { setShowAddHour(false); setCustomHourTask(""); setCustomHourSub(""); fetchAll(); }
    } catch { alert("Connection Error"); }
    finally { setSavingCustom(false); }
  };

  /* ── Delete slot ── */
  const deleteSlot = async (id) => {
    if (String(id).startsWith("temp-")) return;
    if (!confirm("Clear this slot?")) return;
    await fetch("/api/learning/schedule?id=" + id, { method: "DELETE" });
    fetchAll();
  };

  /* ── Toggle done ── */
  const toggleDone = async (id, done) => {
    if (String(id).startsWith("temp-")) return;
    setAllSchedules(prev => prev.map(s => ({ ...s, items: s.items.map(i => i.id === id ? { ...i, done: !done } : i) })));
    try {
      const res = await fetch("/api/learning/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done: !done }),
      });
      if (!res.ok) throw new Error();
    } catch { fetchAll(); }
  };

  const drawerOpen = !!selectedDateStr;

  /* ═══════════════════════════════ RENDER ════════════ */
  return (
    <main style={{ flex: 1, background: "var(--bg-deep)", overflowY: "auto", position: "relative", display: "flex", flexDirection: "column" }}>
      <Topbar title="Monthly Schedule" subtitle="Click any date to view and manage its daily agenda" />

      <div style={{ padding: "clamp(16px,2vw,28px)", flex: 1, display: "flex", flexDirection: "column" }}>

        {/* ─── Full-Width Calendar Card ─── */}
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-1)",
          borderRadius: 24,
          padding: "clamp(16px,2vw,28px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.35)",
          flex: 1,
        }}>

          {/* Calendar Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Calendar size={18} color="#a855f7" />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>
                  {(lang === "ZH" ? MONTHS_ZH : lang === "EN" ? MONTHS_EN : MONTHS_ID)[currentMonth]} {currentYear}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 1 }}>
                  {loading ? "Loading schedules..." : "Click a date to open agenda"}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {/* Legend */}
              <div style={{ display: "flex", gap: 12 }}>
                {[["Study Session", "#a78bfa"], ["Assignment", "#34d399"], ["Health", "#fbbf24"]].map(([k, c]) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
                    <span style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 600 }}>{k}</span>
                  </div>
                ))}
              </div>
              {/* Nav */}
              <div style={{ display: "flex", gap: 4, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-2)", padding: 4, borderRadius: 12 }}>
                <button onClick={handlePrev} style={navBtnStyle}>
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => { setCurrentYear(today.getFullYear()); setCurrentMonth(today.getMonth()); }}
                  style={{ ...navBtnStyle, fontSize: 11, fontWeight: 700 }}>
                  Today
                </button>
                <button onClick={handleNext} style={navBtnStyle}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Day Name Headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, marginBottom: 8 }}>
            {(lang === "ZH" ? DAYS_ZH : lang === "EN" ? DAYS_EN : DAYS_ID).map(day => (
              <div key={day} style={{ textAlign: "center", fontSize: 12, fontWeight: 800, color: "var(--text-faint)", paddingBottom: 8, borderBottom: "1px solid var(--border-1)" }}>
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
            {calendarDays.map((day, idx) => {
              const isSelected  = day.dateStr === selectedDateStr;
              const isToday     = day.dateStr === todayStr;
              const dots        = getDotsForDay(day.dateStr);

              return (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedDateStr(day.dateStr === selectedDateStr ? null : day.dateStr);
                    setActiveSlot(null);
                    setShowAiPanel(false);
                    setShowAddHour(false);
                  }}
                  style={{
                    minHeight: 80,
                    borderRadius: 14,
                    border: isSelected
                      ? "2px solid #a855f7"
                      : isToday
                        ? "1.5px solid rgba(168,85,247,0.45)"
                        : "1px solid var(--border-1)",
                    background: isSelected
                      ? "rgba(168,85,247,0.10)"
                      : day.isCurrentMonth ? "rgba(255,255,255,0.015)" : "transparent",
                    display: "flex", flexDirection: "column",
                    alignItems: "flex-start", justifyContent: "flex-start",
                    padding: "10px 10px 8px",
                    cursor: "pointer", position: "relative",
                    transition: "all 0.18s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: isSelected ? "0 0 20px rgba(168,85,247,0.18)" : "none",
                    opacity: day.isCurrentMonth ? 1 : 0.3,
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.transform = "scale(1.02)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isSelected ? "rgba(168,85,247,0.10)" : day.isCurrentMonth ? "rgba(255,255,255,0.015)" : "transparent"; e.currentTarget.style.transform = "scale(1)"; }}
                >
                  <span style={{ fontSize: 15, fontWeight: isToday ? 900 : isSelected ? 800 : 600, color: isSelected ? "#c084fc" : isToday ? "#a855f7" : "#fff", lineHeight: 1 }}>
                    {day.dayNum}
                  </span>
                  {isToday && (
                    <span style={{ fontSize: 9, fontWeight: 800, color: "#a855f7", background: "rgba(168,85,247,0.15)", padding: "2px 5px", borderRadius: 4, marginTop: 3, letterSpacing: "0.5px" }}>
                      TODAY
                    </span>
                  )}
                  {dots.length > 0 && (
                    <div style={{ display: "flex", gap: 3, position: "absolute", bottom: 8, left: 10 }}>
                      {dots.map((cat, i) => (
                        <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: CAT_STYLE[cat]?.dot || "#94a3b8" }} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
           BACKDROP
      ══════════════════════════════════ */}
      <div
        onClick={() => { setSelectedDateStr(null); setActiveSlot(null); setShowAiPanel(false); setShowAddHour(false); }}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.5)",
          zIndex: 150,
          opacity: drawerOpen ? 1 : 0,
          pointerEvents: drawerOpen ? "auto" : "none",
          transition: "opacity 0.3s ease",
          backdropFilter: drawerOpen ? "blur(2px)" : "none",
          top: TOPBAR_HEIGHT,
        }}
      />

      {/* ══════════════════════════════════
           SLIDE-OUT DRAWER
      ══════════════════════════════════ */}
      <div
        style={{
          position: "fixed",
          top: TOPBAR_HEIGHT,           // ← sits BELOW topbar
          right: 0,
          bottom: 0,
          width: "clamp(340px, 38vw, 500px)",
          background: "linear-gradient(180deg, #0f0f1e 0%, #0c0c1a 100%)",
          borderLeft: "1px solid rgba(168,85,247,0.2)",
          boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
          zIndex: 200,                  // ← above topbar (z-index 100)
          display: "flex",
          flexDirection: "column",
          transform: drawerOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
          overflowY: "auto",
        }}
      >
        {selectedDateStr && (
          <>
            {/* ─── Drawer Header ─── */}
            <div style={{
              padding: "18px 18px 14px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(168,85,247,0.04)",
              position: "sticky",
              top: 0,
              zIndex: 10,
              backdropFilter: "blur(12px)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#a855f7", letterSpacing: "1.5px", marginBottom: 4 }}>
                    {lang === "ZH" ? "每日日程" : lang === "EN" ? "DAILY AGENDA" : "AGENDA HARIAN"}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#fff", lineHeight: 1.3, wordBreak: "break-word" }}>
                    {formattedSelectedDate}
                  </div>
                </div>
                {/* ─── X CLOSE BUTTON — clearly visible ─── */}
                <button
                  onClick={() => { setSelectedDateStr(null); setActiveSlot(null); setShowAiPanel(false); setShowAddHour(false); }}
                  style={{
                    flexShrink: 0,
                    width: 34, height: 34,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: 10,
                    cursor: "pointer",
                    color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.2)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)"; e.currentTarget.style.color = "#f87171"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "#fff"; }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* AI Optimizer Button */}
              <button
                onClick={() => { setShowAiPanel(p => !p); setShowAddHour(false); setActiveSlot(null); }}
                style={{
                  marginTop: 12, width: "100%",
                  background: showAiPanel ? "rgba(168,85,247,0.15)" : "linear-gradient(135deg, #7c3aed, #a855f7)",
                  border: showAiPanel ? "1px solid rgba(168,85,247,0.4)" : "none",
                  borderRadius: 12, padding: "10px 16px",
                  color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "all 0.2s",
                  boxShadow: showAiPanel ? "none" : "0 4px 20px rgba(168,85,247,0.3)",
                }}>
                <Sparkles size={14} />
                {showAiPanel ? "Close AI Optimizer" : "✦ AI Day Optimizer"}
              </button>
            </div>

            {/* ─── AI Panel ─── */}
            {showAiPanel && (
              <div style={{
                margin: "12px 14px 0",
                background: "rgba(168,85,247,0.05)",
                border: "1px solid rgba(168,85,247,0.2)",
                borderRadius: 14, padding: 14,
                animation: "slideInShort 0.25s ease",
              }}>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#a855f7", letterSpacing: "1px", marginBottom: 10 }}>
                  AI OPTIMIZATION SETTINGS
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, background: "rgba(0,0,0,0.25)", padding: 4, borderRadius: 10, marginBottom: 10 }}>
                  {["Full Generate", "AI Day Optimizer"].map(mode => (
                    <button key={mode} type="button" onClick={() => setMode(mode)}
                      style={{ padding: "7px 4px", borderRadius: 8, border: "none", fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                        background: optimizationMode === mode ? "#a855f7" : "transparent", color: "#fff" }}>
                      {mode}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 10, padding: "6px 8px", background: "rgba(255,255,255,0.03)", borderRadius: 8, lineHeight: 1.5 }}>
                  {optimizationMode === "Full Generate"
                    ? "🔄 Generate a completely new schedule from scratch."
                    : "✨ Fill only empty (Resting) slots — preserves your manual entries."}
                </div>
                <form onSubmit={handleGenerate} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <textarea value={userInputMateri} onChange={e => setMateri(e.target.value)}
                    placeholder="Enter topics, tasks, deadlines, or routines for today..."
                    style={{ width: "100%", minHeight: 75, background: "rgba(0,0,0,0.25)", border: "1px solid var(--border-2)", borderRadius: 10, padding: 10, color: "#fff", fontSize: 12, outline: "none", resize: "vertical", boxSizing: "border-box", lineHeight: 1.5 }}
                  />
                  <button disabled={generating || !userInputMateri.trim()} type="submit"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 16px", fontWeight: 800, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: (generating || !userInputMateri.trim()) ? 0.5 : 1, transition: "all 0.2s" }}>
                    {generating ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Sparkles size={14} />}
                    {generating ? "Generating..." : "Generate Schedule"}
                  </button>
                </form>
              </div>
            )}

            {/* ─── Hour Grid ─── */}
            <div style={{ padding: "12px 14px 8px", display: "flex", flexDirection: "column", gap: 6 }}>
              {displayItems.map(item => {
                const { category, displayTask, subText } = parseCategory(item.task);
                const cs = CAT_STYLE[category] || CAT_STYLE["Resting"];
                const isResting = category === "Resting" && displayTask === "+ Resting";
                const isCustom  = !DEFAULT_HOURS.includes(item.time);

                return (
                  <div key={item.time} style={{ position: "relative" }}>
                    <div
                      style={{
                        display: "flex", alignItems: "center",
                        border: item.done ? "1px solid rgba(255,255,255,0.05)"
                          : isResting ? "1px dashed rgba(255,255,255,0.08)"
                          : "1px solid " + cs.border,
                        borderRadius: 12,
                        background: item.done ? "rgba(255,255,255,0.02)" : isResting ? "transparent" : cs.bg,
                        overflow: "hidden", transition: "all 0.18s ease",
                        minHeight: 50, cursor: "pointer",
                      }}
                      onClick={() => openQuickAdd(item.time, item)}
                    >
                      {/* Time Column */}
                      <div style={{
                        width: 56, flexShrink: 0,
                        background: "rgba(0,0,0,0.2)",
                        borderRight: "1px solid " + cs.border,
                        alignSelf: "stretch",
                        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                        fontSize: 11, fontWeight: 800, letterSpacing: "0.5px",
                        color: item.done ? "var(--text-faint)" : isResting ? "rgba(255,255,255,0.3)" : cs.color,
                        gap: 2,
                      }}>
                        {item.time}
                        {isCustom && (
                          <span style={{ fontSize: 8, color: "#a855f7", fontWeight: 900, letterSpacing: "0.5px" }}>CUSTOM</span>
                        )}
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, padding: "7px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}
                        onClick={e => { e.stopPropagation(); openQuickAdd(item.time, item); }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span style={{
                              fontSize: 13, fontWeight: isResting ? 400 : 700,
                              color: item.done ? "var(--text-faint)" : isResting ? "rgba(255,255,255,0.3)" : "#fff",
                              textDecoration: item.done ? "line-through" : "none",
                              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            }}>
                              {displayTask}
                            </span>
                            {!isResting && (
                              <span style={{ fontSize: 9, fontWeight: 800, color: cs.color, background: cs.bg, border: "1px solid " + cs.border, padding: "1px 5px", borderRadius: 4, letterSpacing: "0.5px", whiteSpace: "nowrap" }}>
                                {category.toUpperCase()}
                              </span>
                            )}
                          </div>
                          {subText && <div style={{ fontSize: 10, color: "var(--text-faint)", marginTop: 2, lineHeight: 1.4 }}>{subText}</div>}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                          {!isResting && !item.isTemp && (
                            <button onClick={() => toggleDone(item.id, item.done)}
                              style={{ width: 20, height: 20, border: "2px solid " + (item.done ? cs.color : cs.border), borderRadius: 5, background: item.done ? cs.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.15s", flexShrink: 0 }}>
                              {item.done && <CheckCircle2 size={10} color="#000" strokeWidth={4} />}
                            </button>
                          )}
                          {!item.isTemp && (!isResting || isCustom) && (
                            <button onClick={() => deleteSlot(item.id)}
                              style={{ background: "transparent", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", padding: "3px 4px", borderRadius: 6, transition: "all 0.15s", display: "flex", alignItems: "center" }}
                              onMouseEnter={e => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(248,113,113,0.1)"; }}
                              onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.2)"; e.currentTarget.style.background = "transparent"; }}>
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Add Popup */}
                    {activeSlot === item.time && (
                      <div style={{
                        position: "absolute", zIndex: 100, right: 0,
                        top: "calc(100% + 6px)", width: "100%",
                        background: "#13131f",
                        border: "1px solid rgba(168,85,247,0.3)",
                        borderRadius: 14, padding: 14,
                        boxShadow: "0 16px 48px rgba(0,0,0,0.6)",
                        display: "flex", flexDirection: "column", gap: 10,
                        animation: "slideInShort 0.2s ease",
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: "#fff" }}>Edit — {item.time}</span>
                          <button onClick={() => setActiveSlot(null)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: 2, display: "flex" }}>
                            <X size={14} />
                          </button>
                        </div>
                        <form onSubmit={saveQuickSlot} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {isCustom && (
                            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)", borderRadius: 8, padding: "7px 10px" }}>
                              <Clock size={12} color="var(--text-faint)" />
                              <input type="time" value={qaTime} onChange={e => setQaTime(e.target.value)} style={{ flex: 1, background: "transparent", border: "none", color: "#fff", fontSize: 12, outline: "none", colorScheme: "dark" }} />
                            </div>
                          )}
                          <input type="text" value={qaTask} onChange={e => setQaTask(e.target.value)} placeholder="Task name..." autoFocus
                            style={{ width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)", borderRadius: 8, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none", boxSizing: "border-box" }} />
                          <CategoryPicker value={qaCat} onChange={(cat, resetTask) => { setQaCat(cat); if (resetTask) setQaTask(cat === "Resting" ? "+ Resting" : (qaTask === "+ Resting" ? "" : qaTask)); }} />
                          <input type="text" value={qaSub} onChange={e => setQaSub(e.target.value)} placeholder="Subtext / notes (optional)"
                            style={{ width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)", borderRadius: 8, padding: "7px 10px", color: "#fff", fontSize: 11, outline: "none", boxSizing: "border-box" }} />
                          <button disabled={savingSlot || !qaTask.trim()} type="submit"
                            style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 12px", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, opacity: (savingSlot || !qaTask.trim()) ? 0.5 : 1, transition: "all 0.2s" }}>
                            {savingSlot ? <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> : null}
                            {savingSlot ? "Saving..." : "Confirm ✦"}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ─── Add Custom Hour Button ─── */}
            <div style={{ padding: "4px 14px 20px" }}>
              <button
                onClick={() => { setShowAddHour(p => !p); setActiveSlot(null); setShowAiPanel(false); }}
                style={{
                  width: "100%", padding: "10px 14px",
                  background: showAddHour ? "rgba(168,85,247,0.10)" : "rgba(255,255,255,0.03)",
                  border: "1px dashed " + (showAddHour ? "rgba(168,85,247,0.5)" : "rgba(255,255,255,0.12)"),
                  borderRadius: 12, color: showAddHour ? "#c084fc" : "var(--text-faint)",
                  fontSize: 12, fontWeight: 700, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "all 0.2s",
                }}>
                <Plus size={14} />
                {showAddHour ? "Cancel Custom Hour" : "+ Add Custom Time Slot"}
              </button>

              {/* Custom hour form */}
              {showAddHour && (
                <div style={{
                  marginTop: 10, background: "#13131f",
                  border: "1px solid rgba(168,85,247,0.25)",
                  borderRadius: 14, padding: 14,
                  display: "flex", flexDirection: "column", gap: 10,
                  animation: "slideInShort 0.2s ease",
                }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#a855f7", letterSpacing: "1px" }}>
                    CUSTOM TIME SLOT
                  </div>

                  {/* Time Picker */}
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", display: "block", marginBottom: 5, letterSpacing: "0.5px" }}>TIME (HH:MM)</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Clock size={14} color="var(--text-faint)" style={{ flexShrink: 0 }} />
                      <input
                        type="time"
                        value={customHourVal}
                        onChange={e => setCustomHourVal(e.target.value)}
                        style={{
                          flex: 1, background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)",
                          borderRadius: 8, padding: "7px 10px", color: "#fff", fontSize: 13, fontWeight: 700,
                          outline: "none", boxSizing: "border-box",
                          colorScheme: "dark",
                        }}
                      />
                    </div>
                  </div>

                  <form onSubmit={saveCustomHour} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <input type="text" value={customHourTask} onChange={e => setCustomHourTask(e.target.value)}
                      placeholder="Task name..." autoFocus
                      style={{ width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)", borderRadius: 8, padding: "7px 10px", color: "#fff", fontSize: 12, outline: "none", boxSizing: "border-box" }} />
                    <CategoryPicker value={customHourCat} onChange={(cat) => {
                      setCustomHourCat(cat);
                      if (cat === "Resting") setCustomHourTask("+ Resting");
                      else if (customHourTask === "+ Resting") setCustomHourTask("");
                    }} />
                    <input type="text" value={customHourSub} onChange={e => setCustomHourSub(e.target.value)}
                      placeholder="Subtext / notes (optional)"
                      style={{ width: "100%", background: "rgba(0,0,0,0.3)", border: "1px solid var(--border-2)", borderRadius: 8, padding: "7px 10px", color: "#fff", fontSize: 11, outline: "none", boxSizing: "border-box" }} />
                    <button disabled={savingCustom || !customHourTask.trim()} type="submit"
                      style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", color: "#fff", border: "none", borderRadius: 8, padding: "9px 12px", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, opacity: (savingCustom || !customHourTask.trim()) ? 0.5 : 1, transition: "all 0.2s" }}>
                      {savingCustom ? <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> : <Plus size={12} />}
                      {savingCustom ? "Adding..." : "Add Time Slot"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  );
}

/* ─── Shared category picker sub-component ─── */
function CategoryPicker({ value, onChange }) {
  const CATS = [
    { cat: "Study Session", color: "#a78bfa" },
    { cat: "Assignment",    color: "#34d399" },
    { cat: "Health",        color: "#fbbf24" },
    { cat: "Resting",       color: "#ef4444" },
  ];
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", marginBottom: 5, letterSpacing: "0.5px" }}>CATEGORY</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {CATS.map(({ cat, color }) => {
          const active = value === cat;
          return (
            <button key={cat} type="button" onClick={() => onChange(cat)}
              style={{ padding: "5px 8px", borderRadius: 7, cursor: "pointer", border: "1px solid " + (active ? color : "var(--border-2)"), background: active ? "rgba(255,255,255,0.05)" : "transparent", color: active ? "#fff" : "var(--text-faint)", fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, textAlign: "left", transition: "all 0.15s" }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── nav button shared style ─── */
const navBtnStyle = {
  background: "transparent", border: "none", color: "#fff",
  cursor: "pointer", padding: "6px 10px", borderRadius: 8,
  transition: "all 0.2s", display: "flex", alignItems: "center",
};
