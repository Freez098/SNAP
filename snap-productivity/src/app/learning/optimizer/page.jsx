"use client";
import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { CheckCircle, Sparkles, Wand2, Type, ChevronDown, Check, Copy, RefreshCw, MessageSquare, Maximize2, Minimize2, Languages, HelpCircle } from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useAIFetch } from "@/hooks/useAIFetch";
import { translations } from "@/lib/translations";
import { useRouter } from "next/navigation";

export default function OptimizerPage() {
  const [text, setText] = useState("");
  const [tone, setTone] = useState("Academic / Formal");
  const [selectedEdits, setSelectedEdits] = useState(["Expand"]); // Default checked
  const [showChanges, setShowChanges] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showToneDropdown, setShowToneDropdown] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Load from sessionStorage on mount
  useEffect(() => {
    const savedText = sessionStorage.getItem("opt_text");
    const savedTone = sessionStorage.getItem("opt_tone");
    const savedEdits = sessionStorage.getItem("opt_edits");
    const savedResult = sessionStorage.getItem("opt_result");
    const savedShowChanges = sessionStorage.getItem("opt_show_changes");

    if (savedText !== null) setText(savedText);
    if (savedTone !== null) setTone(savedTone);
    if (savedEdits !== null) {
      try { setSelectedEdits(JSON.parse(savedEdits)); } catch (e) { console.error(e); }
    }
    if (savedResult !== null) {
      try { setResult(JSON.parse(savedResult)); } catch (e) { console.error(e); }
    }
    if (savedShowChanges !== null) {
      setShowChanges(savedShowChanges === "true");
    }
    setIsMounted(true);
  }, []);

  // Save to sessionStorage
  useEffect(() => {
    if (isMounted) sessionStorage.setItem("opt_text", text);
  }, [text, isMounted]);

  useEffect(() => {
    if (isMounted) sessionStorage.setItem("opt_tone", tone);
  }, [tone, isMounted]);

  useEffect(() => {
    if (isMounted) sessionStorage.setItem("opt_edits", JSON.stringify(selectedEdits));
  }, [selectedEdits, isMounted]);

  useEffect(() => {
    if (isMounted) {
      if (result) {
        sessionStorage.setItem("opt_result", JSON.stringify(result));
      } else {
        sessionStorage.removeItem("opt_result");
      }
    }
  }, [result, isMounted]);

  useEffect(() => {
    if (isMounted) sessionStorage.setItem("opt_show_changes", showChanges ? "true" : "false");
  }, [showChanges, isMounted]);
  
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const { aiFetch } = useAIFetch();
  const router = useRouter();

  const getWordCount = (str) => {
    if (!str || !str.trim()) return 0;
    return str.trim().split(/\s+/).length;
  };

  const toggleEdit = (edit) => {
    if (selectedEdits.includes(edit)) {
      setSelectedEdits(selectedEdits.filter(e => e !== edit));
    } else {
      let next = [...selectedEdits, edit];
      if (edit === "Concise") {
        next = next.filter(e => e !== "Expand");
      } else if (edit === "Expand") {
        next = next.filter(e => e !== "Concise");
      }
      setSelectedEdits(next);
    }
  };

  const optimize = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const payload = {
        user_original_text: text,
        user_selected_style: tone,
        user_specific_edits: selectedEdits
      };
      
      const { data, error } = await aiFetch('/api/generate', { 
        prompt: `Input JSON:\n${JSON.stringify(payload)}`, 
        type: 'optimizer'
      });
      
      if (!data || error) { 
        setLoading(false); 
        return; 
      }
      
      let parsed = null;
      try {
        let cleanText = data.result.trim();
        if (cleanText.startsWith("```json")) {
          cleanText = cleanText.substring(7);
        }
        if (cleanText.endsWith("```")) {
          cleanText = cleanText.substring(0, cleanText.length - 3);
        }
        parsed = JSON.parse(cleanText.trim());
      } catch (e) {
        console.error("Failed to parse AI response as JSON, using fallback", e);
        parsed = {
          final_optimized_text: data.result,
          diff_highlighted_text: data.result,
          study_buddy_seed: "Can you explain the improvements made to this text?"
        };
      }
      
      setResult(parsed);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.final_optimized_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const replaceOriginal = () => {
    if (!result) return;
    setText(result.final_optimized_text);
  };

  const askStudyBuddy = () => {
    if (!result || !result.study_buddy_seed) return;
    sessionStorage.setItem("sb_import_summary", result.study_buddy_seed);
    router.push("/learning/study-buddy");
  };

  const TONE_OPTIONS = [
    { value: "Academic / Formal", label: lang === "ID" ? "Akademis / Formal" : lang === "ZH" ? "学术 / 正式" : "Academic / Formal", icon: <Languages size={15} style={{ color: "var(--purple-400)" }} /> },
    { value: "Casual / Personal", label: lang === "ID" ? "Santai / Personal" : lang === "ZH" ? "休闲 / 个人" : "Casual / Personal", icon: <MessageSquare size={15} style={{ color: "var(--blue-400)" }} /> },
    { value: "Creative / Storytelling", label: lang === "ID" ? "Kreatif / Bercerita" : lang === "ZH" ? "创意 / 叙事" : "Creative / Storytelling", icon: <Sparkles size={15} style={{ color: "var(--rose-400)" }} /> },
  ];

  const selectedOption = TONE_OPTIONS.find(o => o.value === tone) || TONE_OPTIONS[0];

  const EditCheckbox = ({ label, icon: Icon }) => {
    const checked = selectedEdits.includes(label);
    const displayLabel = label === "Grammar Only" 
      ? (lang === "ID" ? "Tata Bahasa Saja" : lang === "ZH" ? "仅语法" : "Grammar Only")
      : label === "Concise"
      ? (lang === "ID" ? "Ringkas" : lang === "ZH" ? "简洁" : "Concise")
      : (lang === "ID" ? "Perluas" : lang === "ZH" ? "展开" : "Expand");

    return (
      <div 
        onClick={() => toggleEdit(label)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "6px 12px", borderRadius: "10px",
          background: checked ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.02)",
          border: checked ? "1px solid var(--purple-500)" : "1px solid var(--border-1)",
          cursor: "pointer", userSelect: "none", transition: "all 0.2s"
        }}
        className="hover:border-purple-400"
      >
        <div style={{
          width: 14, height: 14, borderRadius: 4,
          border: checked ? "1px solid var(--purple-500)" : "1px solid var(--text-muted)",
          background: checked ? "var(--purple-500)" : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontSize: 9, fontWeight: "bold"
        }}>
          {checked && "✓"}
        </div>
        {Icon && <Icon size={13} style={{ color: checked ? "var(--purple-400)" : "var(--text-muted)" }} />}
        <span style={{ fontSize: 12, fontWeight: 600, color: checked ? "var(--text-primary)" : "var(--text-secondary)" }}>{displayLabel}</span>
      </div>
    );
  };

  return (
    <div className="page-shell">
      <Topbar title={t.optimizerTitle} subtitle={t.optimizerSub} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* Header */}
          <div style={{ borderRadius: 20, padding: 24, background: "linear-gradient(135deg,rgba(236,72,153,0.15) 0%,rgba(236,72,153,0.05) 100%)", border: "1px solid rgba(236,72,153,0.22)", position: "relative", overflow: "hidden" }}>
             <div style={{ position: "absolute", top: -40, right: -20, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(236,72,153,0.2) 0%,transparent 70%)", pointerEvents: "none" }} />
             <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--grad-pink)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(236,72,153,0.4)", flexShrink: 0 }}>
                <Wand2 size={20} color="#fff" />
              </div>
              <div>
                <h2 className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>AI Writing Optimizer</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.optimizerDesc}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Input Card */}
            <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: 8 }}>
                <Type size={15} style={{ color: "var(--pink-400)" }} />
                <span style={{ fontSize: 13, fontWeight: 700 }}>{t.originalText}</span>
              </div>
              
              <div style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column", position: "relative" }}>
                <textarea 
                  className="snap-input" 
                  style={{ flex: 1, minHeight: 200, resize: "none", border: "none", padding: 0, background: "transparent", fontSize: 14, lineHeight: 1.6, marginBottom: 24 }} 
                  placeholder={t.optimizerPlaceholder} 
                  value={text} 
                  onChange={e => setText(e.target.value)} 
                />
                
                {/* Word Counter */}
                <div style={{ position: "absolute", bottom: 20, right: 20, fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                  {getWordCount(text)} / 1000 {lang === "ZH" ? "字" : "Words"}
                </div>
              </div>

              {/* Bottom bar options */}
              <div style={{ padding: "16px 20px", borderTop: "1px solid var(--border-1)", background: "rgba(255,255,255,0.01)" }}>
                <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
                  
                  {/* Gaya Bahasa Dropdown */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, position: "relative" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase" }}>
                      {lang === "ID" ? "Gaya Bahasa" : lang === "ZH" ? "语言风格" : "Gaya Bahasa"}
                    </span>
                    <button
                      onClick={() => setShowToneDropdown(!showToneDropdown)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        gap: 8, padding: "8px 14px", borderRadius: "12px",
                        background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)",
                        color: "#fff", cursor: "pointer", minWidth: "190px", textAlign: "left"
                      }}
                      className="hover:bg-white/5"
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {selectedOption.icon}
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{selectedOption.label}</span>
                      </div>
                      <ChevronDown size={14} style={{ color: "var(--text-muted)" }} />
                    </button>
                    
                    {showToneDropdown && (
                      <div style={{
                        position: "absolute", bottom: "calc(100% + 8px)", left: 0,
                        width: "220px", background: "var(--bg-surface)", border: "1px solid var(--border-2)",
                        borderRadius: "16px", padding: "8px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                        zIndex: 50, display: "flex", flexDirection: "column", gap: "4px"
                      }} className="animate-pop-out">
                        {TONE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => { setTone(opt.value); setShowToneDropdown(false); }}
                            style={{
                              width: "100%", padding: "10px 12px", textAlign: "left",
                              background: tone === opt.value ? "rgba(139,92,246,0.1)" : "transparent",
                              border: "none", borderRadius: "10px", cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 10,
                              color: tone === opt.value ? "var(--purple-400)" : "var(--text-secondary)",
                              transition: "all 0.2s"
                            }}
                            className="hover:bg-white/5"
                          >
                            {opt.icon}
                            <span style={{ fontSize: 13, fontWeight: tone === opt.value ? 700 : 500, flex: 1 }}>{opt.label}</span>
                            {tone === opt.value && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Specific Edits & Optimize Button */}
                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                    <EditCheckbox label="Grammar Only" icon={Minimize2} />
                    <EditCheckbox label="Concise" icon={Minimize2} />
                    <EditCheckbox label="Expand" icon={Maximize2} />
                    
                    <button 
                      className="snap-btn snap-btn-primary" 
                      onClick={optimize} 
                      disabled={!text.trim() || loading} 
                      style={{ 
                        background: "var(--grad-pink)", 
                        display: "flex", alignItems: "center", gap: 6,
                        height: "38px", padding: "0 18px", borderRadius: "12px",
                        boxShadow: "0 4px 12px rgba(236,72,153,0.25)"
                      }}
                    >
                      {loading ? (
                        <div style={{ width: 14, height: 14, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      <span>{t.optimizeBtn || "Optimize"}</span>
                    </button>
                  </div>

                </div>
              </div>
            </div>

            {/* Output Card */}
            <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
               {loading && (
                 <div style={{ position: "absolute", inset: 0, background: "rgba(5,5,13,0.7)", backdropFilter: "blur(4px)", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                   <Wand2 size={28} style={{ color: "var(--pink-400)", animation: "pulse 1.5s infinite" }} />
                   <p style={{ fontSize: 13, fontWeight: 600 }}>{t.optimizing}</p>
                 </div>
               )}
              
              <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-1)", background: result ? "rgba(236,72,153,0.05)" : "transparent", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CheckCircle size={15} style={{ color: result ? "var(--pink-400)" : "var(--text-faint)" }} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: result ? "var(--text-primary)" : "var(--text-faint)" }}>
                    {t.optimizationResult}
                  </span>
                </div>

                {/* Show Changes Toggle */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => setShowChanges(!showChanges)}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
                    {lang === "ID" ? "Tampilkan Perubahan" : lang === "ZH" ? "显示修改" : "Show Changes"}
                  </span>
                  <div style={{
                    width: 34, height: 18, borderRadius: 9,
                    background: showChanges ? "var(--purple-500)" : "var(--border-2)",
                    position: "relative", transition: "background-color 0.2s"
                  }}>
                    <div style={{
                      width: 12, height: 12, borderRadius: "50%",
                      background: "#fff", position: "absolute", top: 3,
                      left: showChanges ? 19 : 3, transition: "left 0.2s"
                    }} />
                  </div>
                </div>
              </div>

              {/* Output Content */}
              <div style={{ padding: 20, flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", justifyContent: result ? "space-between" : "center" }}>
                {result ? (
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div 
                      style={{ 
                        fontSize: 14, lineHeight: 1.8, color: "var(--text-primary)", 
                        whiteSpace: "pre-wrap", wordBreak: "break-word", flex: 1
                      }}
                    >
                      {showChanges ? (
                        <span dangerouslySetInnerHTML={{ __html: result.diff_highlighted_text }} />
                      ) : (
                        <span>{result.final_optimized_text}</span>
                      )}
                    </div>

                    {/* Bottom Options inside Content area (keeps it looking unified like in design) */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginTop: 24, borderTop: "1px solid var(--border-1)", paddingTop: 16 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          onClick={copyToClipboard}
                          style={{
                            display: "flex", alignItems: "center", gap: 6,
                            padding: "8px 14px", borderRadius: "10px",
                            background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)",
                            color: "var(--text-secondary)", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", transition: "all 0.2s"
                          }}
                          className="hover:bg-white/5 hover:text-white"
                        >
                          <Copy size={13} /> {copied ? (lang === "ID" ? "Disalin!" : lang === "ZH" ? "已复制!" : "Copied!") : (lang === "ID" ? "Salin ke Clipboard" : lang === "ZH" ? "复制结果" : "Copy to Clipboard")}
                        </button>
                        
                        <button
                          onClick={replaceOriginal}
                          style={{
                            display: "flex", alignItems: "center", gap: 6,
                            padding: "8px 14px", borderRadius: "10px",
                            background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)",
                            color: "var(--text-secondary)", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", transition: "all 0.2s"
                          }}
                          className="hover:bg-white/5 hover:text-white"
                        >
                          <RefreshCw size={13} /> {lang === "ID" ? "Ganti Teks Asli" : lang === "ZH" ? "替换原文" : "Replace Original"}
                        </button>

                        <button
                          onClick={askStudyBuddy}
                          style={{
                            display: "flex", alignItems: "center", gap: 6,
                            padding: "8px 14px", borderRadius: "10px",
                            background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)",
                            color: "var(--purple-400)", fontSize: 12, fontWeight: 600,
                            cursor: "pointer", transition: "all 0.2s"
                          }}
                          className="hover:bg-purple-500/20 hover:text-purple-300"
                        >
                          <MessageSquare size={13} /> {lang === "ID" ? "Tanya Study Buddy" : lang === "ZH" ? "询问学习伙伴" : "Ask Study Buddy"}
                        </button>
                      </div>
                      
                      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                        {getWordCount(result.final_optimized_text)} / 1000 {lang === "ZH" ? "字" : "Words"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-faint)", fontSize: 13 }}>
                    {t.optimizerResultPlaceholder}
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

