"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/shared/Topbar";
import {
  FileText, AlignLeft, Sparkles, UploadCloud, ChevronDown,
  RefreshCw, Download, BookOpen, X, Clock, ArrowRight
} from "lucide-react";
import { useAIFetch } from "@/hooks/useAIFetch";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

// ─────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────
const DEPTH_OPTIONS = [
  { key: "Concise",  labelEN: "Concise",  labelID: "Ringkas",   labelZH: "简洁",  pointsEN: "2 pts", pointsID: "2 pts", pointsZH: "2点" },
  { key: "Standard", labelEN: "Standard", labelID: "Standar",   labelZH: "标准",  pointsEN: "4 pts", pointsID: "4 pts", pointsZH: "4点" },
  { key: "Detailed", labelEN: "Detailed", labelID: "Detail",    labelZH: "详细",  pointsEN: "7 pts", pointsID: "7 pts", pointsZH: "7点" },
];

const TONE_OPTIONS = {
  EN: ["Professional", "Academic", "Casual"],
  ID: ["Profesional", "Akademik", "Santai"],
  ZH: ["专业", "学术", "随意"],
};

const TONE_KEYS = ["Professional", "Academic", "Casual"];

const OUTPUT_LANGS = [
  { code: "ID", label: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "EN", label: "English",          flag: "🇬🇧" },
  { code: "ZH", label: "中文 (Chinese)",   flag: "🇨🇳" },
];

function fmtTimeAgo(isoDate, lang) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (lang === "ZH") {
    if (mins < 60) return `${mins} 分钟前`;
    if (hrs < 24) return `${hrs} 小时前`;
    return `${days} 天前`;
  }
  if (lang === "ID") {
    if (mins < 60) return `${mins} mnt lalu`;
    if (hrs < 24) return `${hrs} jam lalu`;
    return `${days} hari lalu`;
  }
  if (mins < 60) return `${mins} min ago`;
  if (hrs < 24) return `${hrs} hr ago`;
  return `${days} days ago`;
}

function buildPrompt(depth, tone, outputLang, docPrompt) {
  const langLabel = OUTPUT_LANGS.find(l => l.code === outputLang)?.label || "English";
  const depthInstructions = {
    Concise:  "Extract 2-3 key bullet points only. Each point should be a single concise sentence.",
    Standard: "Extract 4-5 main bullet points. Balance brevity with completeness.",
    Detailed: "Extract 6-8 in-depth bullet points with sub-arguments. Cover nuances.",
  };
  const toneInstructions = {
    Professional: "Use formal, business-appropriate language.",
    Academic:     "Use scientific/academic terminology relevant to the field.",
    Casual:       "Use simple, friendly everyday language without sacrificing accuracy.",
  };
  return `[STRICT INSTRUCTIONS]
You are a professional document summarizer. Reply ONLY in ${langLabel} language.
Depth: ${depth}. ${depthInstructions[depth] || depthInstructions.Standard}
Tone: ${tone}. ${toneInstructions[tone] || toneInstructions.Professional}

Format each bullet point EXACTLY like this:
**[Key Topic]:** Brief explanation of that point.

Return ONLY a JSON array of strings, each string being one bullet point.
No markdown fences, no explanation, no extra text outside the JSON array.

Example:
["**Photosynthesis:** Plants convert sunlight into glucose using chlorophyll.","**Water Cycle:** Evaporation and condensation form precipitation."]

Summarize this document: ${docPrompt}`;
}

// ─────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────
export default function SummarizerPage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const { aiFetch } = useAIFetch();

  // File state
  const [mediaData, setMediaData] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [mediaName, setMediaName] = useState(null);
  const [mediaSize, setMediaSize] = useState(null);

  // Settings
  const [depth, setDepth] = useState("Standard");
  const [outputLang, setOutputLang] = useState("ID");
  const [toneIdx, setToneIdx] = useState(0); // 0=Professional,1=Academic,2=Casual
  const [langDropOpen, setLangDropOpen] = useState(false);
  const [toneDropOpen, setToneDropOpen] = useState(false);
  const langDropRef = useRef(null);
  const toneDropRef = useRef(null);

  // Result
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // History
  const [history, setHistory] = useState([]);
  const [activeHistory, setActiveHistory] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("snap_summarizer_history");
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    const h = (e) => {
      if (langDropRef.current && !langDropRef.current.contains(e.target)) setLangDropOpen(false);
      if (toneDropRef.current && !toneDropRef.current.contains(e.target)) setToneDropOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResult(null);
    setActiveHistory(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaData(reader.result);
      setMediaType(file.type);
      setMediaName(file.name);
      setMediaSize(file.size);
    };
    reader.readAsDataURL(file);
  };

  const toneKey = TONE_KEYS[toneIdx];
  const toneLabels = TONE_OPTIONS[lang] || TONE_OPTIONS.EN;
  const selectedLangObj = OUTPUT_LANGS.find(l => l.code === outputLang) || OUTPUT_LANGS[0];

  const summarize = async () => {
    if (!mediaData) return;
    setLoading(true);
    setResult(null);
    setActiveHistory(null);
    try {
      const docPrompt = lang === "ID"
        ? "materi di dalam dokumen/gambar ini"
        : lang === "ZH" ? "此文档/图片中的内容" : "the content of this document/image";

      const prompt = buildPrompt(depth, toneKey, outputLang, docPrompt);
      const { data, error } = await aiFetch('/api/generate', {
        prompt, type: "summarizer", imageBase64: mediaData, fileType: mediaType
      });
      if (!data || error) { setLoading(false); return; }

      let parsed = [];
      try {
        const cleaned = data.result.replace(/```json/g, "").replace(/```/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = data.result.split("\n").filter(l => l.trim().length > 0);
      }
      setResult(parsed);

      // Save to history
      const entry = {
        id: Date.now(),
        title: mediaName?.replace(/\.[^/.]+$/, "") || "Document",
        fileName: mediaName,
        date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
        iso: new Date().toISOString(),
        depth, tone: toneKey, outputLang,
        points: parsed,
      };
      const updated = [entry, ...history].slice(0, 15);
      setHistory(updated);
      try { localStorage.setItem("snap_summarizer_history", JSON.stringify(updated)); } catch {}
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null); setMediaData(null); setMediaName(null);
    setMediaType(null); setMediaSize(null); setActiveHistory(null);
  };

  const displayPoints = activeHistory ? activeHistory.points : result;

  function fmtSize(b) {
    if (!b) return "";
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    return (b / (1024 * 1024)).toFixed(1) + " MB";
  }

  // Render a bold-formatted bullet point
  function renderPoint(line) {
    const match = line.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
    if (match) {
      return <><strong style={{ color: "var(--text-primary)" }}>{match[1]}:</strong> {match[2]}</>;
    }
    return line.replace(/^\*\*|\*\*$/g, "").trim();
  }

  const hasFile = !!mediaData;
  const hasResult = !!(displayPoints && displayPoints.length > 0);

  return (
    <div className="page-shell">
      <Topbar title={t.summarizerTitle || "PDF Summarizer"} subtitle={t.summarizerSub || "Feature #2 · Universal Learning"} />
      <div className="page-scroll">
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px 32px", display: "grid", gridTemplateColumns: "1fr 280px", gap: 20, alignItems: "start" }}
          className="summarizer-grid">

          {/* ── LEFT: MAIN CARD ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* File area */}
            <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "visible" }}>
              <div style={{ height: 3, background: "var(--grad-sky)", borderRadius: "18px 18px 0 0" }} />

              {/* File info / upload zone */}
              {hasFile ? (
                <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(14,165,233,0.1)", border: "1px solid rgba(14,165,233,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <FileText size={20} style={{ color: "var(--sky-400)" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{mediaName}</p>
                    <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>{fmtSize(mediaSize)}</p>
                    {hasResult && (
                      <button
                        onClick={handleReset}
                        style={{ fontSize: 11, fontWeight: 700, color: "var(--rose-400)", background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", padding: "2px 10px", borderRadius: 6, marginTop: 6, cursor: "pointer", fontFamily: "inherit" }}>
                        Remove
                      </button>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {hasResult && (
                      <button onClick={summarize} disabled={loading}
                        style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 9, border: "1px solid var(--border-1)", background: "rgba(255,255,255,0.03)", color: "var(--text-secondary)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                        <RefreshCw size={13} /> Re-Summarize (New File)
                      </button>
                    )}
                    <label htmlFor="summarizer-upload" style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 9, border: "1px solid var(--border-1)", background: "rgba(255,255,255,0.03)", color: "var(--text-secondary)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <UploadCloud size={13} /> Upload New
                    </label>
                  </div>
                </div>
              ) : (
                <label htmlFor="summarizer-upload" style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "36px 24px", cursor: "pointer", gap: 8 }}>
                  <UploadCloud size={32} style={{ color: "var(--text-faint)", marginBottom: 4 }} />
                  <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
                    {t.chooseFileLabel || "Choose a PDF or take a photo"}
                  </p>
                  <p style={{ fontSize: 11, color: "var(--text-faint)" }}>PDF, PNG, JPG — {t.maxFileSize || "Max 20 MB"}</p>
                </label>
              )}
              <input type="file" id="summarizer-upload" accept="application/pdf,image/*" capture="environment" style={{ display: "none" }} onChange={handleFileUpload} />
            </div>

            {/* ── Settings ── */}
            <div style={{ borderRadius: 16, background: "var(--bg-card)", border: "1px solid var(--border-1)", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Summary Depth */}
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 10 }}>
                  {lang === "ID" ? "Kedalaman Ringkasan" : lang === "ZH" ? "摘要深度" : "Summary Depth"}
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  {DEPTH_OPTIONS.map(opt => {
                    const active = depth === opt.key;
                    const label = lang === "ID" ? opt.labelID : lang === "ZH" ? opt.labelZH : opt.labelEN;
                    const pts   = lang === "ID" ? opt.pointsID : lang === "ZH" ? opt.pointsZH : opt.pointsEN;
                    return (
                      <button key={opt.key} onClick={() => setDepth(opt.key)}
                        style={{ flex: 1, padding: "9px 8px", borderRadius: 10, border: `1px solid ${active ? "rgba(14,165,233,0.4)" : "var(--border-1)"}`, background: active ? "rgba(14,165,233,0.1)" : "rgba(255,255,255,0.02)", color: active ? "var(--sky-400)" : "var(--text-muted)", fontSize: 12.5, fontWeight: active ? 700 : 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", textAlign: "center" }}>
                        {label} <span style={{ fontSize: 10, opacity: 0.7 }}>({pts})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Output Language */}
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 8 }}>
                  {lang === "ID" ? "Bahasa Output" : lang === "ZH" ? "输出语言" : "Output Language"}
                </p>
                <div style={{ position: "relative" }} ref={langDropRef}>
                  <button onClick={() => setLangDropOpen(v => !v)}
                    style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 10, border: langDropOpen ? "1px solid rgba(14,165,233,0.4)" : "1px solid var(--border-1)", background: "rgba(255,255,255,0.03)", color: "var(--text-primary)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.18s" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16 }}>{selectedLangObj.flag}</span>
                      <span>{selectedLangObj.label}</span>
                    </span>
                    <ChevronDown size={14} style={{ color: "var(--text-faint)", transform: langDropOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                  </button>
                  {langDropOpen && (
                    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 200, background: "var(--bg-float)", border: "1px solid var(--border-2)", borderRadius: 12, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
                      {OUTPUT_LANGS.map(l => (
                        <button key={l.code} onClick={() => { setOutputLang(l.code); setLangDropOpen(false); }}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", border: "none", background: outputLang === l.code ? "rgba(14,165,233,0.1)" : "transparent", color: outputLang === l.code ? "var(--sky-400)" : "var(--text-secondary)", fontSize: 13, fontWeight: outputLang === l.code ? 600 : 400, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "background 0.15s" }}>
                          <span style={{ fontSize: 16 }}>{l.flag}</span> {l.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Tone */}
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 8 }}>
                  {lang === "ID" ? "Tone" : lang === "ZH" ? "语气" : "Tone"}
                </p>
                <div style={{ position: "relative" }} ref={toneDropRef}>
                  <button onClick={() => setToneDropOpen(v => !v)}
                    style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 10, border: toneDropOpen ? "1px solid rgba(14,165,233,0.4)" : "1px solid var(--border-1)", background: "rgba(255,255,255,0.03)", color: "var(--text-primary)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", transition: "all 0.18s" }}>
                    <span>{toneLabels[toneIdx]}</span>
                    <ChevronDown size={14} style={{ color: "var(--text-faint)", transform: toneDropOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                  </button>
                  {toneDropOpen && (
                    <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 200, background: "var(--bg-float)", border: "1px solid var(--border-2)", borderRadius: 12, overflow: "hidden", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
                      {toneLabels.map((tl, i) => (
                        <button key={i} onClick={() => { setToneIdx(i); setToneDropOpen(false); }}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", border: "none", background: toneIdx === i ? "rgba(14,165,233,0.1)" : "transparent", color: toneIdx === i ? "var(--sky-400)" : "var(--text-secondary)", fontSize: 13, fontWeight: toneIdx === i ? 600 : 400, cursor: "pointer", fontFamily: "inherit", textAlign: "left", transition: "background 0.15s" }}>
                          {tl}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Generate button */}
              <button className="snap-btn snap-btn-primary" onClick={summarize}
                disabled={!hasFile || loading}
                style={{ justifyContent: "center", background: "var(--grad-sky)", opacity: !hasFile ? 0.5 : 1 }}>
                {loading
                  ? <><div style={{ width: 15, height: 15, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> {lang === "ID" ? "Membuat ringkasan..." : lang === "ZH" ? "正在摘要..." : "Summarizing..."}</>
                  : <><Sparkles size={15} /> {t.summarizeNow || "Summarize with AI"}</>}
              </button>
            </div>

            {/* ── RESULT ── */}
            {hasResult && (
              <div className="fade-in-up" style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid rgba(14,165,233,0.2)", overflow: "hidden" }}>
                <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-1)", background: "rgba(14,165,233,0.06)", display: "flex", alignItems: "center", gap: 10 }}>
                  <AlignLeft size={15} style={{ color: "var(--sky-400)" }} />
                  <span style={{ fontSize: 14, fontWeight: 700, flex: 1 }}>
                    {activeHistory ? activeHistory.title : (mediaName?.replace(/\.[^/.]+$/, "") || "Summary")}
                  </span>
                  {activeHistory && (
                    <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{activeHistory.date}</span>
                  )}
                </div>
                <div style={{ padding: "18px 20px" }}>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                    {displayPoints.map((line, i) => (
                      <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 14px", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-1)", transition: "background 0.15s", cursor: "default" }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(14,165,233,0.05)"}
                        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--sky-400)", marginTop: 8, flexShrink: 0, boxShadow: "0 0 6px rgba(14,165,233,0.5)" }} />
                        <span style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--text-secondary)" }}>
                          {renderPoint(line)}
                        </span>
                        <ArrowRight size={14} style={{ color: "var(--text-faint)", flexShrink: 0, marginTop: 4, marginLeft: "auto" }} />
                      </li>
                    ))}
                  </ul>

                  {/* Bottom actions */}
                  <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border-1)", display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      onClick={() => {
                        const text = displayPoints.map(p => p.replace(/\*\*/g, "")).join("\n");
                        const blob = new Blob([text], { type: "text/plain" });
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(blob);
                        a.download = `summary_${Date.now()}.txt`;
                        a.click();
                      }}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 9, border: "1px solid var(--border-1)", background: "rgba(255,255,255,0.03)", color: "var(--text-secondary)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                      <Download size={13} /> {lang === "ID" ? "Download Summary" : lang === "ZH" ? "下载摘要" : "Download Summary"}
                    </button>
                    <button
                      onClick={() => {
                        const text = displayPoints.map(p => p.replace(/\*\*/g, "")).join("\n");
                        sessionStorage.setItem("sb_import_summary", text);
                        router.push("/learning/study-buddy");
                      }}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 9, border: "1px solid rgba(14,165,233,0.3)", background: "rgba(14,165,233,0.08)", color: "var(--sky-400)", fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
                      <BookOpen size={13} /> {lang === "ID" ? "Export ke Study Buddy" : lang === "ZH" ? "导出到学习伙伴" : "Export to Study Buddy"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: RECENT SUMMARIES ── */}
          <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden", position: "sticky", top: 80 }}>
            <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>
                {lang === "ID" ? "Ringkasan Terbaru" : lang === "ZH" ? "最近摘要" : "Recent Summaries"}
              </span>
              {history.length > 0 && (
                <button onClick={() => { setHistory([]); try { localStorage.removeItem("snap_summarizer_history"); } catch {} }}
                  style={{ fontSize: 11, color: "var(--text-faint)", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Clear</button>
              )}
            </div>

            {history.length === 0 ? (
              <div style={{ padding: "32px 16px", textAlign: "center" }}>
                <AlignLeft size={26} style={{ color: "var(--text-faint)", margin: "0 auto 10px" }} />
                <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
                  {lang === "ID" ? "Belum ada ringkasan" : lang === "ZH" ? "暂无摘要记录" : "No summaries yet"}
                </p>
              </div>
            ) : (
              <div style={{ padding: "10px 0" }}>
                {history.map((entry) => {
                  const isActive = activeHistory?.id === entry.id;
                  return (
                    <button key={entry.id}
                      onClick={() => { setActiveHistory(isActive ? null : entry); setResult(null); }}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: "none", background: isActive ? "rgba(14,165,233,0.08)" : "transparent", cursor: "pointer", fontFamily: "inherit", textAlign: "left", borderLeft: isActive ? "3px solid var(--sky-400)" : "3px solid transparent", transition: "all 0.15s" }}
                      onMouseEnter={e => !isActive && (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                      onMouseLeave={e => !isActive && (e.currentTarget.style.background = "transparent")}>
                      <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <FileText size={15} style={{ color: "var(--rose-400)" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color: isActive ? "var(--sky-400)" : "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{entry.title}</p>
                        <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                          <Clock size={10} /> {entry.date} · {fmtTimeAgo(entry.iso, lang)}
                        </p>
                      </div>
                      {isActive && <X size={13} style={{ color: "var(--text-faint)", flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive grid fix */}
      <style>{`
        @media (max-width: 768px) {
          .summarizer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
