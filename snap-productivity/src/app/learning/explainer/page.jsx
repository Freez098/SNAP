"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/shared/Topbar";
import {
  Lightbulb, Sparkles, Zap, Copy, Check,
  CreditCard, RefreshCw, Share2, Eye, Star,
  TrendingUp, BookOpen, Brain, X, ChevronRight,
  Calendar
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useAIFetch } from "@/hooks/useAIFetch";

/* ─── Quick Concept Chips ─── */
const QUICK_CONCEPTS = [
  { text: "What is Blockchain?", bg: "rgba(59, 130, 246, 0.08)", border: "rgba(59, 130, 246, 0.25)", color: "#60a5fa" },
  { text: "Explain Machine Learning", bg: "rgba(16, 185, 129, 0.08)", border: "rgba(16, 185, 129, 0.25)", color: "#34d399" },
  { text: "Inflation for Beginners", bg: "rgba(245, 158, 11, 0.08)", border: "rgba(245, 158, 11, 0.25)", color: "#f59e0b" },
  { text: "The Hubble Telescope", bg: "rgba(167, 139, 250, 0.08)", border: "rgba(167, 139, 250, 0.25)", color: "#a78bfa" },
  { text: "How does DNA work?", bg: "rgba(236, 72, 153, 0.08)", border: "rgba(236, 72, 153, 0.25)", color: "#f472b6" },
  { text: "Explain Quantum Computing", bg: "rgba(45, 212, 191, 0.08)", border: "rgba(45, 212, 191, 0.25)", color: "#2dd4bf" },
];

/* ─── Suggestion Chips Under Textarea ─── */
const SUGGESTIONS = [
  "Explain Bayes' theorem with a simple analogy...",
  "What is Fourier Transform in the context of audio...",
  "How does the attention mechanism in Transformers w...",
  "Explain the concept of quantum superposition..."
];

/* ─── History Title Formatter ─── */
function getHistoryTitle(item) {
  let lvlStr = "";
  if (item.level === "expert") lvlStr = "Expert level";
  else if (item.level === "mahasiswa") lvlStr = "Student level";
  else lvlStr = "Very Simple";

  let prefix = "";
  let q = item.query;
  if (item.level === "eli5" && !q.toLowerCase().startsWith("eli5")) {
    prefix = "ELI5: ";
  }

  const status = item.status || "Explored and Bookmarked";

  return `${prefix}${q} (${lvlStr}) - ${status}`;
}

/* ─── Local Storage helpers ─── */
const LS_KEY = "snap_explainer_history";
function getHistory() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function saveHistory(entry) {
  try {
    const prev = getHistory().filter(h => h.query !== entry.query);
    localStorage.setItem(LS_KEY, JSON.stringify([entry, ...prev].slice(0, 20)));
  } catch {}
}

/* ─── Translations ─── */
const getT = (lang) => ({
  EN: {
    title: "Complex Concept Explainer",
    sub: "Simplify complex theories into easy analogies. Choose your level!",
    levelLabel: "Explanation Level", eli5Desc: "Very Simple",
    studentLabel: "Student", studentDesc: "College Level", expertDesc: "In-Depth Technical",
    conceptLabel: "Concept to Explain",
    placeholder: "Example: Explain Bayes theorem with an analogy...",
    explaining: "AI is explaining...", explainBtn: "Explain with AI",
    aiExpl: "AI Explanation", copied: "Copied!", copy: "Copy",
    systemPrompt: "Explain at level", replyLang: "ENGLISH",
    statsTitle: "Concept Stats", totalExpl: "Total Explanations",
    favLevel: "Favorite Level", mostTopic: "Most Questioned Topic",
    histTitle: "Your Explanation History", noHist: "No explanations yet",
    quickAdd: "Quick Add Concepts", view: "View", rerun: "Re-run",
    flashcard: "Flashcard", share: "Share",
    fcPrompt: "Do you want to create a flashcard using this topic?",
    fcYes: "Yes, Create Flashcard!", fcNo: "No, thanks",
    savedLevel: "Saved to Flashcards",
  },
  ID: {
    title: "Penjelas Konsep Kompleks",
    sub: "Sederhanakan teori rumit jadi analogi yang mudah dipahami. Pilih level!",
    levelLabel: "Level Penjelasan", eli5Desc: "Sangat Sederhana",
    studentLabel: "Mahasiswa", studentDesc: "Level Kuliah", expertDesc: "Teknis Mendalam",
    conceptLabel: "Konsep yang Ingin Dijelaskan",
    placeholder: "Contoh: Jelaskan teorema Bayes dengan analogi...",
    explaining: "AI sedang menjelaskan...", explainBtn: "Jelaskan dengan AI",
    aiExpl: "Penjelasan AI", copied: "Disalin!", copy: "Salin",
    systemPrompt: "Jelaskan dengan level", replyLang: "INDONESIAN",
    statsTitle: "Statistik Konsep", totalExpl: "Total Penjelasan",
    favLevel: "Level Favorit", mostTopic: "Topik Paling Banyak",
    histTitle: "Riwayat Penjelasanmu", noHist: "Belum ada penjelasan",
    quickAdd: "Konsep Cepat", view: "Lihat", rerun: "Ulangi",
    flashcard: "Flashcard", share: "Bagikan",
    fcPrompt: "Buat flashcard dari topik ini?",
    fcYes: "Ya, Buat Flashcard!", fcNo: "Tidak, terima kasih",
    savedLevel: "Disimpan ke Flashcards",
  },
  ZH: {
    title: "复杂概念解析器",
    sub: "将复杂的理论简化为易懂的比喻。选择你的理解水平！",
    levelLabel: "解释水平", eli5Desc: "非常简单",
    studentLabel: "大学生", studentDesc: "大学水平", expertDesc: "深入的技术细节",
    conceptLabel: "待解释的概念",
    placeholder: "例如：用比喻解释贝叶斯定理...",
    explaining: "AI 正在解析...", explainBtn: "用 AI 解析",
    aiExpl: "AI 解析结果", copied: "已复制！", copy: "复制",
    systemPrompt: "用这个水平解释", replyLang: "CHINESE/MANDARIN",
    statsTitle: "概念统计", totalExpl: "总解释数",
    favLevel: "最喜欢的级别", mostTopic: "最多问的主题",
    histTitle: "您的解释历史", noHist: "暂无解释历史",
    quickAdd: "快速添加概念", view: "查看", rerun: "重跑",
    flashcard: "闪卡", share: "分享",
    fcPrompt: "您想为这个主题创建闪卡吗？",
    fcYes: "是的，创建闪卡！", fcNo: "不，谢谢",
    savedLevel: "已保存到闪卡",
  }
})[lang] || getT("EN");

/* ─── Level badge colors ─── */
const LEVEL_COLOR = {
  eli5: { bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.3)", text: "#34d399" },
  mahasiswa: { bg: "rgba(96,165,250,0.12)", border: "rgba(96,165,250,0.3)", text: "#60a5fa" },
  expert: { bg: "rgba(167,139,250,0.12)", border: "rgba(167,139,250,0.3)", text: "#a78bfa" },
};

export default function ExplainerPage() {
  const { lang } = useLangStore();
  const t = getT(lang);
  const router = useRouter();

  const LEVELS = [
    { val: "eli5",      label: "ELI5",          desc: t.eli5Desc },
    { val: "mahasiswa", label: t.studentLabel,   desc: t.studentDesc },
    { val: "expert",    label: "Expert",         desc: t.expertDesc },
  ];

  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("mahasiswa");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [showFCModal, setShowFCModal] = useState(false); // Flashcard confirmation modal
  const [fcCreating, setFcCreating] = useState(false);
  const [toast, setToast] = useState(null);
  const { aiFetch } = useAIFetch();

  // Load history from localStorage on mount
  useEffect(() => { setHistory(getHistory()); }, []);

  // Derived stats
  const totalExpl = history.length;
  const favLevel = (() => {
    if (!history.length) return "-";
    const counts = history.reduce((acc, h) => { acc[h.level] = (acc[h.level] || 0) + 1; return acc; }, {});
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (!top) return "-";
    const lv = LEVELS.find(l => l.val === top[0]);
    return `${lv?.label || top[0]} - ${top[1]}`;
  })();
  const mostTopic = (() => {
    if (!history.length) return "-";
    // Extract first 2 words of each query as "topic"
    const topics = history.map(h => h.query.split(" ").slice(0, 2).join(" "));
    const counts = topics.reduce((acc, t) => { acc[t] = (acc[t] || 0) + 1; return acc; }, {});
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
  })();

  const explain = async (overrideQuery) => {
    const q = (overrideQuery || query).trim();
    if (!q) return;
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await aiFetch('/api/generate', {
        prompt: `[Instruction: You MUST reply in ${t.replyLang} language. You MUST include lots of relevant emojis throughout the explanation!]\n\n${t.systemPrompt} ${level}:\n${q}`,
        type: 'explainer'
      });
      if (!data || error) { setLoading(false); return; }
      let aiText = data.result;
      if (aiText.includes("SUGGESTION:")) {
        aiText = aiText.split("SUGGESTION:")[0].trim();
      }
      setResult(aiText);
      if (overrideQuery) setQuery(overrideQuery);

      // Save to history
      const entry = {
        id: Date.now(),
        query: q,
        level,
        result: aiText,
        createdAt: new Date().toISOString(),
        status: "Explored and Bookmarked"
      };
      saveHistory(entry);
      setHistory(getHistory());
    } catch (e) {
      setResult("AI error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(result || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadHistoryItem = (item) => {
    setQuery(item.query);
    setLevel(item.level);
    setResult(item.result);
  };

  const handleShare = (item) => {
    const updatedHistory = history.map(h => {
      if (h.id === item.id) {
        return { ...h, status: "Shared to Study Buddy" };
      }
      return h;
    });
    localStorage.setItem(LS_KEY, JSON.stringify(updatedHistory));
    setHistory(updatedHistory);
    
    try {
      const shareUrl = `${window.location.origin}/learning/explainer?query=${encodeURIComponent(item.query)}&level=${item.level}`;
      navigator.clipboard.writeText(shareUrl);
    } catch (e) {}
    
    setToast(lang === "ID" ? "Tautan disalin! Dibagikan ke Study Buddy." : lang === "ZH" ? "链接已复制！分享到学习伙伴。" : "Link copied! Shared to Study Buddy.");
    setTimeout(() => setToast(null), 3000);
  };

  const handleFlashcardClick = (item) => {
    const updatedHistory = history.map(h => {
      if (h.id === item.id) {
        return { ...h, status: "Saved to Flashcards" };
      }
      return h;
    });
    localStorage.setItem(LS_KEY, JSON.stringify(updatedHistory));
    setHistory(updatedHistory);
    
    setQuery(item.query);
    setLevel(item.level);
    setResult(item.result);
    setShowFCModal(true);
  };

  const handleSuggestionClick = (sug) => {
    const cleanSug = sug.endsWith("...") ? sug.slice(0, -3) : sug;
    setQuery(cleanSug);
    explain(cleanSug);
  };

  const handleFlashcardYes = async () => {
    setFcCreating(true);
    try {
      // Create 3 flashcards via the API using the topic
      await fetch("/api/learning/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_ai", topic: query, lang: t.replyLang }),
      });
    } catch (e) { console.error(e); }
    setShowFCModal(false);
    setFcCreating(false);
    // Navigate to flashcards with topic in query param
    router.push(`/learning/flashcards?fromExplainer=${encodeURIComponent(query)}`);
  };

  const levelC = LEVEL_COLOR[level];

  return (
    <div className="page-shell">
      <Topbar
        title={t.title}
        subtitle={lang === "EN" ? "Feature #2 · Universal Learning" : (lang === "ZH" ? "功能 #2 · 通用学习" : "Fitur #2 · Universal Learning")}
      />
      <div className="page-scroll">
        <div style={{ padding: "clamp(12px,2vw,24px)", maxWidth: 1400, margin: "0 auto" }}>

          {/* ── HERO BANNER ── */}
          <div style={{
            borderRadius: 20, padding: "clamp(18px,3vw,28px)",
            background: "linear-gradient(135deg,rgba(245,158,11,0.18) 0%,rgba(245,158,11,0.06) 100%)",
            border: "1px solid rgba(245,158,11,0.22)", position: "relative", overflow: "hidden",
            marginBottom: "clamp(16px,2vw,24px)"
          }}>
            <div style={{ position: "absolute", top: -50, right: -30, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle,rgba(245,158,11,0.25) 0%,transparent 70%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
              <div style={{ width: 52, height: 52, borderRadius: 15, background: "var(--grad-amber)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(245,158,11,0.5)", flexShrink: 0 }}>
                <Lightbulb size={24} color="#fff" />
              </div>
              <div>
                <h2 className="font-display" style={{ fontSize: "clamp(17px,2.5vw,22px)", fontWeight: 800 }}>{t.title}</h2>
                <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 2 }}>{t.sub}</p>
              </div>
            </div>
          </div>

          {/* ── QUICK ADD CHIPS ── */}
          <div style={{ marginBottom: "clamp(14px,2vw,20px)" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
              <Zap size={11} style={{ color: "var(--amber-400)" }} /> {t.quickAdd}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {QUICK_CONCEPTS.map(c => (
                <button key={c.text} onClick={() => explain(c.text)} style={{
                  padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: 600,
                  background: c.bg, border: `1px solid ${c.border}`,
                  color: c.color, cursor: "pointer", transition: "all 0.15s"
                }} className="hover:brightness-125 hover:scale-105">
                  {c.text}
                </button>
              ))}
            </div>
          </div>

          {/* ── MAIN Responsive Layout (Flexbox) ── */}
          <div style={{ display: "flex", gap: "clamp(14px,2vw,24px)", flexWrap: "wrap", alignItems: "start" }}>

            {/* ── LEFT: Input + Result + History ── */}
            <div style={{ flex: "1 1 600px", minWidth: 0, display: "flex", flexDirection: "column", gap: "clamp(18px,2vw,24px)" }}>

              {/* Input Card */}
              <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden" }}>
                <div style={{ height: 3, background: "var(--grad-amber)" }} />
                <div style={{ padding: "clamp(16px,2vw,22px)" }}>

                  {/* Level selector */}
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>{t.levelLabel}</label>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {LEVELS.map(l => (
                        <button key={l.val} onClick={() => setLevel(l.val)} style={{
                          flex: 1, minWidth: 80, padding: "9px 12px", borderRadius: 10,
                          border: `1px solid ${level === l.val ? "rgba(245,158,11,0.5)" : "var(--border-1)"}`,
                          background: level === l.val ? "rgba(245,158,11,0.12)" : "rgba(255,255,255,0.03)",
                          cursor: "pointer", transition: "all var(--t-fast)"
                        }}>
                          <p style={{ fontSize: 12.5, fontWeight: 700, color: level === l.val ? "var(--amber-400)" : "var(--text-secondary)" }}>{l.label}</p>
                          <p style={{ fontSize: 10.5, color: "var(--text-faint)", marginTop: 2 }}>{l.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Concept Label */}
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>CONCEPT TO EXPLAIN</label>
                  <textarea
                    className="snap-input"
                    rows={3}
                    placeholder={t.placeholder}
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    style={{ resize: "vertical", minHeight: 90 }}
                  />

                  {/* Suggestion Chips */}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, marginBottom: 4 }}>
                    {SUGGESTIONS.map((sug) => (
                      <button
                        key={sug}
                        onClick={() => handleSuggestionClick(sug)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 99,
                          fontSize: 11.5,
                          fontWeight: 500,
                          background: "rgba(255, 255, 255, 0.03)",
                          border: "1px solid rgba(255, 255, 255, 0.06)",
                          color: "var(--text-secondary)",
                          cursor: "pointer",
                          transition: "all 0.15s",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "100%"
                        }}
                        className="hover:bg-white/[0.08] hover:border-white/15 hover:text-white"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                    <button
                      className="snap-btn snap-btn-primary"
                      onClick={() => explain()}
                      disabled={loading || !query.trim()}
                      style={{ flex: 1, justifyContent: "center", background: "var(--grad-amber)", opacity: !query.trim() ? 0.5 : 1 }}
                    >
                      {loading
                        ? <><div style={{ width: 14, height: 14, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite", marginRight: 6 }} /> {t.explaining}</>
                        : <><Sparkles size={14} style={{ marginRight: 6 }} /> {t.explainBtn}</>
                      }
                    </button>
                    <button
                      onClick={() => {
                        const histEl = document.getElementById("explanation-history-section");
                        if (histEl) histEl.scrollIntoView({ behavior: "smooth" });
                      }}
                      style={{
                        padding: "10px 20px", borderRadius: 12, fontSize: 13, fontWeight: 700,
                        background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                        color: "var(--text-primary)", cursor: "pointer", transition: "all 0.15s",
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}
                      className="hover:bg-white/5 hover:border-white/15"
                    >
                      {lang === "ID" ? "Lihat Riwayat" : lang === "ZH" ? "查看历史" : "Show History"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Result Card */}
              {result && (
                <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid rgba(245,158,11,0.25)", overflow: "hidden" }} className="fade-in-up">
                  {/* Result header */}
                  <div style={{
                    padding: "12px 18px", borderBottom: "1px solid var(--border-1)",
                    background: "rgba(245,158,11,0.06)",
                    display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Zap size={14} style={{ color: "var(--amber-400)" }} />
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{t.aiExpl}</span>
                      <span style={{
                        fontSize: 10, padding: "2px 8px", borderRadius: 99,
                        background: levelC.bg, border: `1px solid ${levelC.border}`, color: levelC.text, fontWeight: 700
                      }}>
                        {LEVELS.find(l => l.val === level)?.label}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {/* 🃏 Flashcard button */}
                      <button
                        onClick={() => setShowFCModal(true)}
                        style={{
                          display: "flex", alignItems: "center", gap: 5,
                          padding: "5px 12px", borderRadius: 10, fontSize: 12, fontWeight: 700,
                          background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)",
                          color: "var(--purple-400)", cursor: "pointer", transition: "all 0.15s"
                        }}
                        className="hover:bg-purple-500/20"
                        title="Save to Flashcards"
                      >
                        <CreditCard size={13} /> {t.flashcard}
                      </button>
                      {/* Copy button */}
                      <button onClick={copy} className="snap-btn snap-btn-ghost snap-btn-sm" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        {copied ? <><Check size={12} /> {t.copied}</> : <><Copy size={12} /> {t.copy}</>}
                      </button>
                    </div>
                  </div>

                  {/* Result body */}
                  <div style={{ padding: "clamp(14px,2vw,22px)" }}>
                    {result.split("\n\n").map((para, i) => (
                      <p key={i} style={{ fontSize: 13.5, lineHeight: 1.8, color: "var(--text-secondary)", marginBottom: 12, whiteSpace: "pre-wrap" }}
                        dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>') }} />
                    ))}
                  </div>

                  {/* Bottom CTA row */}
                  <div style={{ padding: "10px 18px 14px", borderTop: "1px solid var(--border-1)", display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      onClick={() => setShowFCModal(true)}
                      style={{
                        display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
                        borderRadius: 12, fontSize: 12.5, fontWeight: 700,
                        background: "linear-gradient(135deg,rgba(124,58,237,0.18),rgba(139,92,246,0.12))",
                        border: "1px solid rgba(124,58,237,0.35)", color: "var(--purple-400)", cursor: "pointer", transition: "all 0.2s",
                        boxShadow: "0 0 20px rgba(124,58,237,0.12)"
                      }}
                      className="hover:scale-105 hover:bg-purple-500/25"
                    >
                      <CreditCard size={14} />
                      {lang === "ID" ? "Simpan ke Flashcard" : lang === "ZH" ? "保存为闪卡" : "Save to Flashcard"}
                    </button>
                    <button onClick={() => { setResult(null); setQuery(""); }} className="snap-btn snap-btn-ghost snap-btn-sm">
                      <RefreshCw size={13} /> {lang === "ID" ? "Ulangi" : lang === "ZH" ? "重置" : "Reset"}
                    </button>
                  </div>
                </div>
              )}

              {/* ── YOUR EXPLANATION HISTORY ── */}
              <div id="explanation-history-section" style={{ marginTop: 8 }}>
                <h3 className="font-display" style={{ fontSize: "clamp(16px,2.5vw,19px)", fontWeight: 800, color: "#fff", marginBottom: 16 }}>
                  {t.histTitle}
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {history.length === 0 ? (
                    <div style={{ padding: "32px", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-1)", textAlign: "center" }}>
                      <p style={{ fontSize: 13, color: "var(--text-muted)" }}>{t.noHist}</p>
                    </div>
                  ) : (
                    history.map(item => {
                      const date = new Date(item.createdAt);
                      const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                      const displayTitle = getHistoryTitle(item);
                      
                      return (
                        <div
                          key={item.id}
                          style={{
                            padding: "16px 20px",
                            borderRadius: 16,
                            background: "linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)",
                            border: "1px solid rgba(255,255,255,0.06)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 16,
                            transition: "all 0.2s ease"
                          }}
                          className="hover:bg-white/[0.06] hover:border-white/15 hover:shadow-lg group"
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1, minWidth: 0 }}>
                            {/* Calendar Icon Box */}
                            <div style={{
                              width: 46,
                              height: 46,
                              borderRadius: 12,
                              border: "1px solid rgba(255,255,255,0.08)",
                              background: "rgba(255,255,255,0.03)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0
                            }}>
                              <Calendar size={18} style={{ color: "rgba(255,255,255,0.7)" }} />
                            </div>
                            
                            {/* Text Info */}
                            <div style={{ minWidth: 0 }}>
                              <p style={{
                                fontSize: 14,
                                fontWeight: 700,
                                color: "#fff",
                                marginBottom: 4,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }} title={displayTitle}>
                                {displayTitle}
                              </p>
                              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                {date.getHours() % 12 || 12}. {formattedDate}
                              </p>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div style={{ display: "flex", gap: 6, flexShrink: 0 }} className="flex-wrap md:flex-nowrap">
                            <button
                              onClick={() => loadHistoryItem(item)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "6px 14px",
                                borderRadius: 99,
                                fontSize: 12,
                                fontWeight: 600,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.08)",
                                color: "rgba(255,255,255,0.8)",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              className="hover:bg-white/10 hover:text-white hover:border-white/15"
                            >
                              <Eye size={13} />
                              <span>{t.view}</span>
                            </button>
                            
                            <button
                              onClick={() => { setQuery(item.query); setLevel(item.level); explain(item.query); }}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "6px 14px",
                                borderRadius: 99,
                                fontSize: 12,
                                fontWeight: 600,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.08)",
                                color: "rgba(255,255,255,0.8)",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              className="hover:bg-white/10 hover:text-white hover:border-white/15"
                            >
                              <RefreshCw size={12} />
                              <span>{t.rerun}</span>
                            </button>
                            
                            <button
                              onClick={() => handleFlashcardClick(item)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "6px 14px",
                                borderRadius: 99,
                                fontSize: 12,
                                fontWeight: 600,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.08)",
                                color: "rgba(255,255,255,0.8)",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              className="hover:bg-white/10 hover:text-white hover:border-white/15"
                            >
                              <CreditCard size={13} />
                              <span>{t.flashcard}</span>
                            </button>
                            
                            <button
                              onClick={() => handleShare(item)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "6px 14px",
                                borderRadius: 99,
                                fontSize: 12,
                                fontWeight: 600,
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.08)",
                                color: "rgba(255,255,255,0.8)",
                                cursor: "pointer",
                                transition: "all 0.15s"
                              }}
                              className="hover:bg-white/10 hover:text-white hover:border-white/15"
                            >
                              <Share2 size={12} />
                              <span>{t.share}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Stats Panel ── */}
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "clamp(14px,2vw,20px)" }}>

              {/* Concept Stats Card */}
              <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden" }}>
                <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: 8 }}>
                  <TrendingUp size={14} style={{ color: "var(--amber-400)" }} />
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{t.statsTitle}</span>
                </div>
                <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
                  {/* Total */}
                  <div style={{ borderRadius: 12, padding: "12px 14px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{t.totalExpl}</p>
                    <p style={{ fontSize: 28, fontWeight: 900, color: "var(--amber-400)" }}>{totalExpl}</p>
                  </div>
                  {/* Fav Level */}
                  <div style={{ borderRadius: 12, padding: "12px 14px", background: "rgba(96,165,250,0.06)", border: "1px solid rgba(96,165,250,0.15)" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      <Star size={9} fill="currentColor" style={{ color: "#fbbf24" }} /> {t.favLevel}
                    </p>
                    <p style={{ fontSize: 14, fontWeight: 800, color: "#60a5fa" }}>{favLevel}</p>
                  </div>
                  {/* Most Topic */}
                  <div style={{ borderRadius: 12, padding: "12px 14px", background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.15)" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                      <Brain size={9} style={{ color: "#a78bfa" }} /> {t.mostTopic}
                    </p>
                    <p style={{ fontSize: 13, fontWeight: 700, color: "var(--purple-400)", wordBreak: "break-word" }}>{mostTopic}</p>
                  </div>
                </div>
              </div>

              {/* Sparkle Ornament */}
              <div style={{ display: "flex", justifyContent: "center", marginTop: 24, opacity: 0.15 }}>
                <Sparkles size={64} style={{ color: "#fff", filter: "drop-shadow(0 0 15px rgba(255,255,255,0.3))" }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── FLASHCARD CONFIRMATION MODAL ── */}
      {showFCModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 10000,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(16px)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 20
        }}>
          <div className="fade-in-up" style={{
            width: "100%", maxWidth: 420,
            background: "var(--bg-surface)", border: "1px solid rgba(124,58,237,0.3)",
            borderRadius: 28, padding: 32,
            boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.12)"
          }}>
            {/* Icon */}
            <div style={{ width: 64, height: 64, borderRadius: 20, background: "linear-gradient(135deg,#7c3aed,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", boxShadow: "0 0 30px rgba(124,58,237,0.4)" }}>
              <CreditCard size={30} color="#fff" />
            </div>

            {/* Text */}
            <h3 style={{ fontSize: 18, fontWeight: 800, textAlign: "center", marginBottom: 8, color: "#fff" }}>
              {t.fcPrompt}
            </h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", textAlign: "center", marginBottom: 6, lineHeight: 1.5 }}>
              {lang === "ID" ? "Topik:" : lang === "ZH" ? "主题：" : "Topic:"}
            </p>
            <div style={{ padding: "8px 14px", borderRadius: 10, background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.25)", marginBottom: 24, textAlign: "center" }}>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: "var(--purple-400)", wordBreak: "break-word" }}>"{query}"</p>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                onClick={handleFlashcardYes}
                disabled={fcCreating}
                style={{
                  padding: "14px", borderRadius: 16, fontWeight: 800, fontSize: 15, cursor: "pointer",
                  background: "var(--grad-purple)", color: "#fff", border: "none",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  boxShadow: "0 10px 30px rgba(124,58,237,0.35)", transition: "all 0.2s",
                  opacity: fcCreating ? 0.7 : 1
                }}
                className="hover:scale-[1.02]"
              >
                {fcCreating
                  ? <><div style={{ width: 16, height: 16, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Generating...</>
                  : <><CreditCard size={16} /> {t.fcYes}</>
                }
              </button>
              <button
                onClick={() => setShowFCModal(false)}
                style={{
                  padding: "12px", borderRadius: 14, fontWeight: 700, fontSize: 14, cursor: "pointer",
                  background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border-1)", transition: "all 0.15s"
                }}
                className="hover:bg-white/5 hover:text-white"
              >
                {t.fcNo}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 10000,
          background: "rgba(16,185,129,0.95)", border: "1px solid rgba(16,185,129,0.3)",
          padding: "12px 24px", borderRadius: 12, color: "#fff", fontWeight: 700, fontSize: 13.5,
          boxShadow: "0 10px 30px rgba(0,0,0,0.5), 0 0 20px rgba(16,185,129,0.2)",
          display: "flex", alignItems: "center", gap: 8
        }} className="fade-in-up">
          <Check size={16} />
          {toast}
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
