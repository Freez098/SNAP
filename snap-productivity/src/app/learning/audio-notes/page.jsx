"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Topbar from "@/components/shared/Topbar";
import {
  Languages, Mic, Square, Image as ImageIcon, ArrowLeftRight, Sparkles,
  Copy, Trash2, BookOpen, MessageSquare, ChevronDown, CheckCircle2,
  AlertCircle, Globe, BookMarked, Zap, X, Clock, Camera
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useModelStore } from "@/store/model-store";
import { translations } from "@/lib/translations";

// ── Language Data ────────────────────────────────────────────────────────────
const LANGUAGES = [
  { code: "id",   label: "🇮🇩 Indonesian",    myMemory: "id"   },
  { code: "en",   label: "🇬🇧 English",        myMemory: "en"   },
  { code: "zh",   label: "🇨🇳 Mandarin",       myMemory: "zh-CN"},
  { code: "ja",   label: "🇯🇵 Japanese",       myMemory: "ja"   },
  { code: "ko",   label: "🇰🇷 Korean",         myMemory: "ko"   },
  { code: "ar",   label: "🇸🇦 Arabic",         myMemory: "ar"   },
  { code: "fr",   label: "🇫🇷 French",         myMemory: "fr"   },
  { code: "de",   label: "🇩🇪 German",         myMemory: "de"   },
  { code: "es",   label: "🇪🇸 Spanish",        myMemory: "es"   },
  { code: "pt",   label: "🇧🇷 Portuguese",     myMemory: "pt-BR"},
  { code: "ru",   label: "🇷🇺 Russian",        myMemory: "ru"   },
  { code: "hi",   label: "🇮🇳 Hindi",          myMemory: "hi"   },
  { code: "th",   label: "🇹🇭 Thai",           myMemory: "th"   },
  { code: "vi",   label: "🇻🇳 Vietnamese",     myMemory: "vi"   },
  { code: "ms",   label: "🇲🇾 Malay",          myMemory: "ms"   },
  { code: "tr",   label: "🇹🇷 Turkish",        myMemory: "tr"   },
  { code: "nl",   label: "🇳🇱 Dutch",          myMemory: "nl"   },
  { code: "it",   label: "🇮🇹 Italian",        myMemory: "it"   },
];

const TARGET_LANGS = LANGUAGES;

// Non-Latin languages that benefit from romanization
const NON_LATIN = new Set(["zh", "ja", "ko", "ar", "hi", "th", "ru"]);

const SPEECH_LANGS = [
  { value: "id-ID", label: "🇮🇩 Indonesian"   },
  { value: "en-US", label: "🇬🇧 English (US)" },
  { value: "zh-CN", label: "🇨🇳 Mandarin"     },
  { value: "ja-JP", label: "🇯🇵 Japanese"     },
  { value: "ko-KR", label: "🇰🇷 Korean"       },
  { value: "fr-FR", label: "🇫🇷 French"       },
  { value: "de-DE", label: "🇩🇪 German"       },
  { value: "es-ES", label: "🇪🇸 Spanish"      },
  { value: "ar-SA", label: "🇸🇦 Arabic"       },
];

// ── Language Selector Dropdown ───────────────────────────────────────────────
function LangSelector({ value, onChange, options, id }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find(l => l.code === value) || options[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", userSelect: "none" }} id={id}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "8px 14px", borderRadius: 12,
          background: "var(--bg-card)", border: "1px solid var(--border-1)",
          cursor: "pointer", fontSize: 14, fontWeight: 600,
          color: "var(--text-primary)", minWidth: 160,
          transition: "all 0.2s", whiteSpace: "nowrap"
        }}
        className="hover:border-purple-500/50"
      >
        <Globe size={14} style={{ color: "var(--purple-400)", flexShrink: 0 }} />
        <span style={{ flex: 1, textAlign: "left" }}>{selected?.label}</span>
        <ChevronDown size={14} style={{ color: "var(--text-muted)", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", left: 0, zIndex: 200,
          background: "var(--bg-surface)", border: "1px solid var(--border-1)",
          borderRadius: 14, padding: "6px", minWidth: 200,
          boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
          maxHeight: 260, overflowY: "auto"
        }} className="no-scrollbar">
          {options.map(lang => (
            <button
              key={lang.code}
              onClick={() => { onChange(lang.code); setOpen(false); }}
              style={{
                width: "100%", textAlign: "left", padding: "8px 12px", borderRadius: 8,
                background: value === lang.code ? "rgba(124,58,237,0.15)" : "transparent",
                border: "none", cursor: "pointer", fontSize: 13,
                fontWeight: value === lang.code ? 700 : 400,
                color: value === lang.code ? "var(--purple-400)" : "var(--text-secondary)",
                transition: "all 0.15s", display: "block"
              }}
              className="hover:bg-white/5"
            >
              {lang.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 2500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: "var(--bg-surface)", border: "1px solid rgba(16,185,129,0.3)",
      borderRadius: 14, padding: "12px 18px", display: "flex", alignItems: "center", gap: 10,
      boxShadow: "0 8px 32px rgba(0,0,0,0.3)", animation: "fadeInUp 0.3s ease"
    }}>
      <CheckCircle2 size={16} style={{ color: "var(--emerald-400)" }} />
      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)" }}><X size={14} /></button>
    </div>
  );
}

// ── Mode Badge ───────────────────────────────────────────────────────────────
function ModeBadge({ mode }) {
  if (!mode) return null;
  const isAI = mode === "ai";
  return (
    <span style={{
      fontSize: 10, padding: "2px 8px", borderRadius: 6, fontWeight: 800, letterSpacing: "0.04em",
      background: isAI ? "rgba(124,58,237,0.15)" : "rgba(16,185,129,0.12)",
      color: isAI ? "var(--purple-400)" : "var(--emerald-400)",
      border: `1px solid ${isAI ? "rgba(124,58,237,0.25)" : "rgba(16,185,129,0.25)"}`,
    }}>
      {isAI ? "✨ AI" : "⚡ Free"}
    </span>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AITranslatorPage() {
  const { lang } = useLangStore();
  const { model: activeModel } = useModelStore();
  const t = translations[lang] || translations.EN;

  const [activeTab, setActiveTab] = useState("text");

  // Shared language state
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("id");
  const [academicMode, setAcademicMode] = useState(false);

  // Text tab
  const [sourceText, setSourceText] = useState("");

  // Result state — unified
  const [resultMode, setResultMode] = useState(null);       // "quick" | "ai"
  const [quickResult, setQuickResult] = useState(null);      // { translation, romanization }
  const [aiResult, setAiResult] = useState(null);            // { translation, detected_source, romanization, confidence, note }
  const [loadingQuick, setLoadingQuick] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [error, setError] = useState(null);

  // Romanization for quick mode
  const [romanizing, setRomanizing] = useState(false);

  // Audio tab
  const [recording, setRecording] = useState(false);
  const [speechLang, setSpeechLang] = useState("id-ID");
  const [audioTranscript, setAudioTranscript] = useState("");
  const [audioTime, setAudioTime] = useState(0);
  const [supportSpeech, setSupportSpeech] = useState(true);
  const recognitionRef = useRef(null);

  // Image tab
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [scanningImage, setScanningImage] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Webcam tab/modal states
  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  const [webcamStream, setWebcamStream] = useState(null);
  const [webcamError, setWebcamError] = useState(null);
  const videoRef = useRef(null);

  const openWebcam = async () => {
    setIsWebcamOpen(true);
    setWebcamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setWebcamStream(stream);
    } catch (err) {
      console.error("Webcam error:", err);
      setWebcamError("Could not access camera. Please check permissions.");
    }
  };

  const closeWebcam = useCallback(() => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(track => track.stop());
      setWebcamStream(null);
    }
    setIsWebcamOpen(false);
    setWebcamError(null);
  }, [webcamStream]);

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "captured_photo.jpg", { type: "image/jpeg" });
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        closeWebcam();
        handleImageScan(file);
      }
    }, "image/jpeg", 0.95);
  };

  useEffect(() => {
    if (isWebcamOpen && webcamStream && videoRef.current) {
      videoRef.current.srcObject = webcamStream;
      videoRef.current.play().catch(err => console.error("Video play error:", err));
    }
  }, [isWebcamOpen, webcamStream]);

  useEffect(() => {
    return () => {
      if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [webcamStream]);

  // History
  const [history, setHistory] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState(null);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg) => setToast(msg);

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem("snap_translator_history");
      if (saved) setHistory(JSON.parse(saved));
    } catch (_) {}
  }, []);

  const saveToHistory = useCallback((entry) => {
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, 30);
      try { localStorage.setItem("snap_translator_history", JSON.stringify(updated)); } catch (_) {}
      return updated;
    });
  }, []);

  // Speech recognition
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      recognitionRef.current = new SR();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (ev) => {
        let txt = "";
        for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript + " ";
        setAudioTranscript(txt);
      };
      recognitionRef.current.onerror = (e) => console.error("Speech error", e.error);
    } else {
      setSupportSpeech(false);
    }
  }, []);

  useEffect(() => {
    let int;
    if (recording) int = setInterval(() => setAudioTime(s => s + 1), 1000);
    return () => clearInterval(int);
  }, [recording]);

  const toggleRecording = () => {
    if (recording) {
      setRecording(false);
      recognitionRef.current?.stop();
    } else {
      setRecording(true);
      setAudioTime(0);
      setAudioTranscript("");
      if (recognitionRef.current) {
        recognitionRef.current.lang = speechLang;
        recognitionRef.current.start();
      }
    }
  };

  const clearResults = () => {
    setQuickResult(null);
    setAiResult(null);
    setResultMode(null);
    setError(null);
  };

  // ── QUICK TRANSLATE (Free — Google Translate) ────────────────────────────
  const quickTranslate = async (textOverride) => {
    const text = (textOverride ?? sourceText).trim();
    if (!text) return;

    clearResults();
    setLoadingQuick(true);
    setError(null);

    try {
      const srcCode = sourceLang === "auto" ? "auto" : sourceLang;
      const tgtCode = targetLang;

      // Unofficial Google Translate endpoint — free, accurate, no API key needed
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${srcCode}&tl=${tgtCode}&dt=t&dt=ld&q=${encodeURIComponent(text)}`;
      const res = await fetch(url);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      // Google Translate returns nested arrays: data[0] = [[translated, original, ...], ...]
      let translated = "";
      if (Array.isArray(data[0])) {
        translated = data[0]
          .filter(chunk => Array.isArray(chunk) && chunk[0])
          .map(chunk => chunk[0])
          .join("");
      }
      if (!translated) throw new Error("Empty translation result");

      // Detected source language is in data[2] (e.g., "en", "id")
      let detectedSource = null;
      try {
        if (data[2] && typeof data[2] === "string") {
          detectedSource = data[2].toUpperCase();
        }
      } catch (_) {}

      setQuickResult({ translation: translated, romanization: null, detectedSource });
      setResultMode("quick");

      // Auto-romanize for non-Latin target languages
      if (NON_LATIN.has(targetLang)) {
        setRomanizing(true);
        try {
          const romRes = await fetch("/api/romanize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: translated, lang: targetLang })
          });
          const romData = await romRes.json();
          if (romRes.ok && !romData.error && !romData.skip) {
            setQuickResult(prev => ({ ...prev, romanization: romData.result, romanLabel: romData.label }));
          }
        } catch (_) {}
        finally { setRomanizing(false); }
      }

      // Save history
      saveToHistory({
        id: Date.now(),
        mode: "quick",
        sourceText: text.slice(0, 200),
        translation: translated.slice(0, 200),
        sourceLang: detectedSource || srcCode,
        targetLang: tgtCode,
        targetCode: targetLang,
        academicMode: false,
        timestamp: new Date().toISOString(),
      });

    } catch (e) {
      // Fallback: try MyMemory API if Google Translate fails
      try {
        const srcEntry = LANGUAGES.find(l => l.code === sourceLang);
        const tgtEntry = LANGUAGES.find(l => l.code === targetLang);
        const srcMM = srcEntry?.myMemory || "en";
        const tgtMM = tgtEntry?.myMemory  || "id";
        const fbUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent((textOverride ?? sourceText).trim())}&langpair=${srcMM}|${tgtMM}`;
        const fbRes = await fetch(fbUrl);
        const fbData = await fbRes.json();
        if (fbData.responseStatus === 200 && fbData.responseData?.translatedText) {
          const translated = fbData.responseData.translatedText;
          setQuickResult({ translation: translated, romanization: null, detectedSource: null });
          setResultMode("quick");
          saveToHistory({
            id: Date.now(), mode: "quick",
            sourceText: (textOverride ?? sourceText).trim().slice(0, 200),
            translation: translated.slice(0, 200),
            sourceLang: srcMM, targetLang: tgtMM, targetCode: targetLang,
            academicMode: false, timestamp: new Date().toISOString(),
          });
          return;
        }
      } catch (_) {}
      setError("Quick Translate: " + e.message);
    } finally {
      setLoadingQuick(false);
    }
  };


  // ── AI TRANSLATE (Gemini) ─────────────────────────────────────────────────
  const aiTranslate = async (textOverride) => {
    const text = (textOverride ?? sourceText).trim();
    if (!text) return;

    clearResults();
    setLoadingAI(true);
    setError(null);

    try {
      const modelId  = activeModel || "gemini-2.5-flash";
      const srcLabel = LANGUAGES.find(l => l.code === sourceLang)?.label?.split(" ")?.slice(1)?.join(" ") || "Auto";
      const tgtLabel = TARGET_LANGS.find(l => l.code === targetLang)?.label?.split(" ")?.slice(1)?.join(" ") || "Indonesian";

      const promptStr = `${srcLabel}|||${tgtLabel}|||${academicMode}|||${text}`;

      const res  = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptStr, type: "translator", modelId })
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "AI translation failed");

      let parsed;
      try {
        const cleaned = data.result.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
        parsed = JSON.parse(cleaned);
      } catch (_) {
        parsed = { translation: data.result, detected_source: srcLabel, romanization: "", confidence: "high", note: "" };
      }

      setAiResult(parsed);
      setResultMode("ai");

      saveToHistory({
        id: Date.now(),
        mode: "ai",
        sourceText: text.slice(0, 200),
        translation: parsed.translation.slice(0, 200),
        sourceLang: parsed.detected_source || srcLabel,
        targetLang: tgtLabel,
        targetCode: targetLang,
        academicMode,
        timestamp: new Date().toISOString(),
      });

    } catch (e) {
      setError("AI Translate: " + e.message);
    } finally {
      setLoadingAI(false);
    }
  };

  // ── Image Scan & Translate ────────────────────────────────────────────────
  const handleImageScan = async (fileOverride) => {
    const file = fileOverride || imageFile;
    if (!file) return;
    setScanningImage(true);
    setError(null);
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const base64   = ev.target.result.split(",")[1];
          const modelId  = activeModel || "gemini-2.5-flash";
          const tgtLabel = TARGET_LANGS.find(l => l.code === targetLang)?.label?.split(" ")?.slice(1)?.join(" ") || "Indonesian";

          const ocrRes  = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: "Extract all text from this image verbatim. Return only the extracted text, no explanations.",
              imageBase64: base64, fileType: file.type,
              type: "image_ocr", modelId
            })
          });
          const ocrData = await ocrRes.json();
          if (!ocrRes.ok || ocrData.error) {
            throw new Error(ocrData.message || ocrData.error || "OCR extraction failed.");
          }
          
          const extracted = (ocrData.result || "").trim();
          if (!extracted) {
            throw new Error("No text detected in the image. Please try another image/photo.");
          }
          setSourceText(extracted);

          const prompt = `Auto|||${tgtLabel}|||${academicMode}|||${extracted}`;
          const transRes  = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt, type: "translator", modelId })
          });
          const transData = await transRes.json();
          if (!transRes.ok || transData.error) {
            throw new Error(transData.message || transData.error || "AI translation failed.");
          }

          let parsed;
          try {
            const cleaned = transData.result.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
            parsed = JSON.parse(cleaned);
          } catch (_) {
            parsed = { translation: transData.result, detected_source: "Auto", romanization: "", confidence: "medium", note: "" };
          }

          setAiResult(parsed);
          setResultMode("ai");
          setActiveTab("text");

          saveToHistory({
            id: Date.now(), mode: "ai",
            sourceText: extracted.slice(0, 200),
            translation: (parsed.translation || "").slice(0, 200),
            sourceLang: parsed.detected_source || "Auto",
            targetLang: tgtLabel, targetCode: targetLang,
            academicMode, timestamp: new Date().toISOString(),
          });
        } catch (err) {
          console.error("Image scanner error:", err);
          setError(err.message);
        } finally {
          setScanningImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      setError(e.message);
      setScanningImage(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === "Auto") return;
    const ns = targetLang; const nt = sourceLang;
    setSourceLang(ns); setTargetLang(nt);
    const curTranslation = aiResult?.translation || quickResult?.translation;
    if (curTranslation) { setSourceText(curTranslation); clearResults(); }
  };

  const copyResult = () => {
    const text = aiResult?.translation || quickResult?.translation || "";
    navigator.clipboard.writeText(text);
    showToast("Copied!");
  };

  const createFlashcards = () => { showToast(t.flashcardsSent || "Flashcards created!"); };
  const exportStudyBuddy = () => {
    const translation = aiResult?.translation || quickResult?.translation;
    if (!translation) return;
    const txt = `[SNAP AI Translator]\nSource: ${sourceText}\nTranslation: ${translation}`;
    navigator.clipboard.writeText(txt);
    showToast(t.studyBuddySent || "Copied to clipboard!");
  };

  const loadHistory = (entry) => {
    setSourceText(entry.sourceText);
    setTargetLang(entry.targetCode || "id");
    clearResults();
    setSelectedHistory(entry.id);
  };

  const deleteHistory = (id) => {
    setHistory(prev => {
      const updated = prev.filter(h => h.id !== id);
      try { localStorage.setItem("snap_translator_history", JSON.stringify(updated)); } catch (_) {}
      return updated;
    });
    if (selectedHistory === id) setSelectedHistory(null);
  };

  const getConfidenceColor = (c) => c === "high" ? "var(--emerald-400)" : c === "medium" ? "#f59e0b" : "var(--rose-400)";
  const isLoading = loadingQuick || loadingAI;
  const hasResult = !!aiResult || !!quickResult;
  const currentTranslation = aiResult?.translation || quickResult?.translation;

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); quickTranslate(); }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "Enter") { e.preventDefault(); aiTranslate(); }
  };

  const srcLabel = LANGUAGES.find(l => l.code === sourceLang)?.label?.split(" ")?.slice(1)?.join(" ") || "Auto";
  const tgtLabel = TARGET_LANGS.find(l => l.code === targetLang)?.label?.split(" ")?.slice(1)?.join(" ") || "Indonesian";

  return (
    <div className="page-shell">
      <Topbar title={t.translatorTitle || "AI Translator"} subtitle={t.translatorSub || "Feature #10 · Universal Learning"} />
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      <div className="page-scroll">
        <div className="page-container" style={{ maxWidth: 1400, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: "clamp(16px,3vw,28px)" }}>

          {/* ── Header ─────────────────────────────────────────── */}
          <div style={{
            borderRadius: 20, padding: "20px 24px",
            background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(16,185,129,0.06) 100%)",
            border: "1px solid rgba(124,58,237,0.2)", position: "relative", overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -40, right: -20, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.15) 0%,transparent 70%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative", flexWrap: "wrap" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(124,58,237,0.4)", flexShrink: 0 }}>
                <Languages size={20} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <h2 className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>{t.translatorTitle || "AI Translator"}</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.translatorDesc || "Translate text, audio, and images instantly."}</p>
              </div>

              {/* Academic Mode Toggle */}
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", flexShrink: 0 }}>
                <div style={{
                  width: 44, height: 24, borderRadius: 12, position: "relative",
                  background: academicMode ? "var(--grad-purple)" : "var(--bg-hover)",
                  border: `1px solid ${academicMode ? "rgba(124,58,237,0.5)" : "var(--border-1)"}`,
                  transition: "all 0.25s", cursor: "pointer",
                  boxShadow: academicMode ? "0 0 12px rgba(124,58,237,0.35)" : "none"
                }} onClick={() => setAcademicMode(v => !v)}>
                  <div style={{
                    position: "absolute", top: 3, left: academicMode ? 22 : 3,
                    width: 16, height: 16, borderRadius: "50%",
                    background: "#fff", transition: "left 0.25s",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.3)"
                  }} />
                </div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: academicMode ? "var(--purple-400)" : "var(--text-muted)" }}>
                    <BookMarked size={10} style={{ display: "inline", marginRight: 3 }} />
                    {t.academicMode || "Academic Mode"}
                  </p>
                  <p style={{ fontSize: 10, color: "var(--text-faint)" }}>AI only</p>
                </div>
              </label>
            </div>
          </div>

          {/* ── Main Grid ───────────────────────────────────────── */}
          <div style={{ display: "grid", gap: "clamp(16px,3vw,28px)", alignItems: "start" }} className="grid-cols-1 lg:grid-cols-[1fr_300px]">

            {/* ── Left Column ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Tab Bar */}
              <div style={{ display: "flex", gap: 6, padding: 4, background: "var(--bg-card)", borderRadius: 14, border: "1px solid var(--border-1)", width: "fit-content" }}>
                {[
                  { key: "text",  Icon: Languages,  label: t.textTab  || "Text"  },
                  { key: "audio", Icon: Mic,         label: t.audioTab || "Audio" },
                  { key: "image", Icon: ImageIcon,   label: t.imageTab || "Image" },
                ].map(({ key, Icon, label }) => (
                  <button key={key} onClick={() => setActiveTab(key)} style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "8px 18px", borderRadius: 10, border: "none", cursor: "pointer",
                    background: activeTab === key ? "var(--grad-purple)" : "transparent",
                    color: activeTab === key ? "#fff" : "var(--text-muted)",
                    fontSize: 13, fontWeight: 700,
                    boxShadow: activeTab === key ? "0 4px 14px rgba(124,58,237,0.3)" : "none",
                    transition: "all 0.2s"
                  }}>
                    <Icon size={14} />{label}
                  </button>
                ))}
              </div>

              {/* ══ TEXT TAB ══════════════════════════════════════ */}
              {activeTab === "text" && (
                <>
                  {/* Language Bar */}
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 10, flexWrap: "wrap" }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>
                        {t.sourceLang || "From:"}
                      </p>
                      <LangSelector value={sourceLang} onChange={setSourceLang} options={LANGUAGES} id="source-lang-selector" />
                    </div>
                    <button onClick={swapLanguages} title={t.swapLanguages} style={{
                      width: 38, height: 38, borderRadius: "50%",
                      background: "var(--bg-card)", border: "1px solid var(--border-1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer",
                      color: "var(--purple-400)",
                      transition: "all 0.2s", marginBottom: 2
                    }} className="hover:bg-white/5">
                      <ArrowLeftRight size={16} />
                    </button>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>
                        {t.targetLang || "To:"}
                      </p>
                      <LangSelector value={targetLang} onChange={setTargetLang} options={TARGET_LANGS} id="target-lang-selector" />
                    </div>
                  </div>

                  {/* Dual Panel */}
                  <div style={{ display: "grid", gap: 12 }} className="grid-cols-1 md:grid-cols-2">

                    {/* ── Source Panel ── */}
                    <div style={{ borderRadius: 18, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                      <div style={{ padding: "11px 16px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "rgba(14,165,233,0.7)" }} />
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)" }}>{t.sourceText || "Source"}</span>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button onClick={() => navigator.clipboard.writeText(sourceText)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 4 }} className="hover:text-sky-400"><Copy size={12} /></button>
                          <button onClick={() => { setSourceText(""); clearResults(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 4 }} className="hover:text-rose-400"><Trash2 size={12} /></button>
                        </div>
                      </div>
                      <textarea
                        id="source-text-input"
                        value={sourceText}
                        onChange={e => setSourceText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t.sourceTextPlaceholder || "Type or paste text..."}
                        style={{
                          flex: 1, minHeight: 200, resize: "none", border: "none", outline: "none",
                          background: "transparent", padding: "14px 16px", fontSize: 14,
                          lineHeight: 1.7, color: "var(--text-primary)", fontFamily: "inherit"
                        }}
                      />
                      <div style={{ padding: "7px 14px", borderTop: "1px solid var(--border-1)" }}>
                        <span style={{ fontSize: 10, color: "var(--text-faint)" }}>{sourceText.length} chars</span>
                      </div>
                    </div>

                    {/* ── Result Panel ── */}
                    <div style={{
                      borderRadius: 18, background: "var(--bg-card)",
                      border: `1px solid ${hasResult ? (resultMode === "ai" ? "rgba(124,58,237,0.3)" : "rgba(16,185,129,0.3)") : "var(--border-1)"}`,
                      overflow: "hidden", display: "flex", flexDirection: "column", transition: "border-color 0.3s"
                    }}>
                      <div style={{ padding: "11px 16px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{ width: 7, height: 7, borderRadius: "50%", background: hasResult ? (resultMode === "ai" ? "rgba(124,58,237,0.8)" : "rgba(16,185,129,0.8)") : "rgba(255,255,255,0.15)" }} />
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)" }}>{t.translatedText || "Translation"}</span>
                          <ModeBadge mode={resultMode} />
                          {aiResult?.confidence && (
                            <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(255,255,255,0.05)", color: getConfidenceColor(aiResult.confidence), fontWeight: 700 }}>
                              {aiResult.confidence}
                            </span>
                          )}
                          {/* Show detected language for Quick mode in header */}
                          {quickResult?.detectedSource && (
                            <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(16,185,129,0.1)", color: "var(--emerald-400)", fontWeight: 700 }}>
                              {quickResult.detectedSource}
                            </span>
                          )}
                        </div>
                        {hasResult && (
                          <button onClick={copyResult} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 4 }} className="hover:text-purple-400"><Copy size={12} /></button>
                        )}
                      </div>

                      <div style={{ flex: 1, minHeight: 200, padding: 16, overflowY: "auto" }}>
                        {(loadingQuick || loadingAI) ? (
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid rgba(124,58,237,0.2)", borderTop: `3px solid ${loadingAI ? "var(--purple-400)" : "var(--emerald-400)"}`, animation: "spin 0.9s linear infinite" }} />
                            <p style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>
                              {loadingAI ? "AI is translating..." : "Translating..."}
                            </p>
                          </div>
                        ) : aiResult ? (
                          <div className="fade-in-up">
                            {aiResult.detected_source && (
                              <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                Detected: {aiResult.detected_source}
                              </p>
                            )}
                            <p style={{ fontSize: 15, lineHeight: 1.8, color: "var(--text-primary)", fontWeight: 500, marginBottom: aiResult.romanization ? 14 : 0 }}>
                              {aiResult.translation}
                            </p>
                            {aiResult.romanization && (
                              <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)", marginBottom: 12 }}>
                                <p style={{ fontSize: 10, fontWeight: 700, color: "var(--purple-400)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>Romanization</p>
                                <p style={{ fontSize: 13, color: "var(--sky-400)", fontStyle: "italic", lineHeight: 1.7 }}>{aiResult.romanization}</p>
                              </div>
                            )}
                            {aiResult.note && (
                              <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
                                <p style={{ fontSize: 10, fontWeight: 700, color: "#f59e0b", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>Note</p>
                                <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>{aiResult.note}</p>
                              </div>
                            )}
                          </div>
                        ) : quickResult ? (
                          <div className="fade-in-up">
                            {/* Detected language label for Auto mode */}
                            {quickResult.detectedSource && (
                              <p style={{ fontSize: 10, fontWeight: 700, color: "var(--text-faint)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                🌐 Detected: <span style={{ color: "var(--emerald-400)" }}>{quickResult.detectedSource}</span>
                              </p>
                            )}
                            <p style={{ fontSize: 15, lineHeight: 1.8, color: "var(--text-primary)", fontWeight: 500 }}>
                              {quickResult.translation}
                            </p>
                            {(romanizing || quickResult.romanization) && (
                              <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 10, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
                                <p style={{ fontSize: 10, fontWeight: 700, color: "var(--emerald-400)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                                  {quickResult.romanLabel || "Romanization"}
                                </p>
                                {romanizing
                                  ? <p style={{ fontSize: 12, color: "var(--text-faint)", fontStyle: "italic" }}>Generating...</p>
                                  : <p style={{ fontSize: 13, color: "var(--sky-400)", fontStyle: "italic", lineHeight: 1.7 }}>{quickResult.romanization}</p>
                                }
                              </div>
                            )}
                            {/* Upgrade hint */}
                            <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 10, background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
                              <Sparkles size={12} style={{ color: "var(--purple-400)", flexShrink: 0 }} />
                              <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5 }}>
                                Want confidence score, notes &amp; better accuracy? Try <strong style={{ color: "var(--purple-400)" }}>✨ AI Translate</strong>.
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p style={{ fontSize: 13, color: "var(--text-faint)", fontStyle: "italic", textAlign: "center", marginTop: 40 }}>
                            {error || (t.translatedTextPlaceholder || "Translation will appear here...")}
                          </p>
                        )}
                      </div>

                      {hasResult && (
                        <div style={{ padding: "8px 14px", borderTop: "1px solid var(--border-1)", display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button onClick={createFlashcards} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)", color: "var(--purple-400)", fontSize: 11, fontWeight: 700, cursor: "pointer" }} className="hover:bg-purple-500/20">
                            <BookOpen size={10} /> {t.createFlashcards || "Flashcards"}
                          </button>
                          <button onClick={exportStudyBuddy} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 8, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "var(--emerald-400)", fontSize: 11, fontWeight: 700, cursor: "pointer" }} className="hover:bg-emerald-500/20">
                            <MessageSquare size={10} /> {t.exportStudyBuddy || "Study Buddy"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Error */}
                  {error && (
                    <div style={{ padding: "12px 16px", borderRadius: 12, background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", display: "flex", gap: 10, alignItems: "center" }}>
                      <AlertCircle size={14} style={{ color: "var(--rose-400)", flexShrink: 0 }} />
                      <p style={{ fontSize: 13, color: "var(--rose-400)", lineHeight: 1.5 }}>{error}</p>
                    </div>
                  )}

                  {/* ── Action Buttons ── */}
                  <div style={{ display: "grid", gap: 10 }} className="grid-cols-1 sm:grid-cols-2">

                    {/* Quick Translate */}
                    <button
                      id="quick-translate-btn"
                      onClick={() => quickTranslate()}
                      disabled={isLoading || !sourceText.trim()}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                        padding: "13px 20px", borderRadius: 16, border: "1.5px solid rgba(16,185,129,0.4)",
                        cursor: sourceText.trim() && !isLoading ? "pointer" : "not-allowed",
                        background: sourceText.trim() ? "rgba(16,185,129,0.1)" : "transparent",
                        color: sourceText.trim() ? "var(--emerald-400)" : "var(--text-faint)",
                        fontSize: 14, fontWeight: 700, transition: "all 0.2s",
                        opacity: isLoading && !loadingQuick ? 0.5 : 1,
                      }}
                      className="hover:bg-emerald-500/15"
                    >
                      {loadingQuick ? (
                        <><div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(16,185,129,0.3)", borderTop: "2px solid var(--emerald-400)", animation: "spin 0.8s linear infinite" }} /> Translating...</>
                      ) : (
                        <><Zap size={15} fill="currentColor" /> ⚡ Quick Translate
                          <span style={{ fontSize: 10, opacity: 0.65, fontWeight: 400 }}>· Free · Ctrl+Enter</span>
                        </>
                      )}
                    </button>

                    {/* AI Translate */}
                    <button
                      id="ai-translate-btn"
                      onClick={() => aiTranslate()}
                      disabled={isLoading || !sourceText.trim()}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                        padding: "13px 20px", borderRadius: 16, border: "none",
                        cursor: sourceText.trim() && !isLoading ? "pointer" : "not-allowed",
                        background: sourceText.trim() ? "var(--grad-purple)" : "var(--bg-card)",
                        color: sourceText.trim() ? "#fff" : "var(--text-faint)",
                        fontSize: 14, fontWeight: 700, transition: "all 0.2s",
                        boxShadow: sourceText.trim() ? "0 6px 20px rgba(124,58,237,0.35)" : "none",
                        opacity: isLoading && !loadingAI ? 0.5 : 1,
                      }}
                    >
                      {loadingAI ? (
                        <><div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", animation: "spin 0.8s linear infinite" }} /> AI translating...</>
                      ) : (
                        <><Sparkles size={15} /> ✨ AI Translate
                          <span style={{ fontSize: 10, opacity: 0.75, fontWeight: 400 }}>· {srcLabel} → {tgtLabel}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Keyboard hints */}
                  <p style={{ fontSize: 10, color: "var(--text-faint)", textAlign: "center" }}>
                    Ctrl+Enter → Quick · Ctrl+Shift+Enter → AI
                  </p>
                </>
              )}

              {/* ══ AUDIO TAB ══════════════════════════════════════ */}
              {activeTab === "audio" && (
                <div style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden" }}>
                  {!supportSpeech && (
                    <div style={{ padding: "14px 20px", background: "rgba(244,63,94,0.08)", borderBottom: "1px solid rgba(244,63,94,0.2)", display: "flex", gap: 10, alignItems: "center" }}>
                      <AlertCircle size={14} style={{ color: "var(--rose-400)" }} />
                      <p style={{ fontSize: 13, color: "var(--rose-400)" }}>{t.browserNotSupport}</p>
                    </div>
                  )}
                  <div style={{ padding: "40px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, position: "relative" }}>
                    {recording && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at center, rgba(244,63,94,0.1) 0%, transparent 60%)", pointerEvents: "none", animation: "pulseDot 2s infinite" }} />}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, zIndex: 1 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Language:</span>
                      <select value={speechLang} onChange={e => setSpeechLang(e.target.value)} disabled={recording} className="snap-input" style={{ padding: "6px 12px", height: "auto", fontSize: 13, borderRadius: 8 }}>
                        {SPEECH_LANGS.map(l => <option key={l.value} value={l.value} style={{ color: "black" }}>{l.label}</option>)}
                      </select>
                    </div>
                    <p style={{ fontSize: 48, fontWeight: 800, fontFamily: "var(--font-mono)", color: recording ? "var(--rose-400)" : "var(--text-primary)", zIndex: 1, letterSpacing: "0.05em" }}>
                      {Math.floor(audioTime / 60).toString().padStart(2, "0")}:{(audioTime % 60).toString().padStart(2, "0")}
                    </p>
                    <button onClick={toggleRecording} disabled={!supportSpeech} style={{
                      width: 72, height: 72, borderRadius: "50%",
                      background: recording ? "rgba(244,63,94,0.12)" : "var(--grad-purple)",
                      border: recording ? "2px solid var(--rose-400)" : "none",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: supportSpeech ? "pointer" : "not-allowed",
                      boxShadow: recording ? "0 0 28px rgba(244,63,94,0.35)" : "0 0 22px rgba(124,58,237,0.45)",
                      transition: "all 0.3s", zIndex: 1
                    }}>
                      {recording ? <Square size={26} color="var(--rose-400)" fill="currentColor" /> : <Mic size={30} color="#fff" />}
                    </button>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", zIndex: 1 }}>
                      {recording ? "Recording... tap to stop" : "Tap to speak"}
                    </p>
                  </div>
                  {audioTranscript && (
                    <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border-1)" }}>
                      <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Transcript</p>
                      <p style={{ fontSize: 14, lineHeight: 1.7, color: "var(--text-primary)", marginBottom: 14 }}>{audioTranscript}</p>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button onClick={() => { setSourceText(audioTranscript); setActiveTab("text"); quickTranslate(audioTranscript); }} className="snap-btn snap-btn-secondary snap-btn-sm" style={{ color: "var(--emerald-400)", borderColor: "rgba(16,185,129,0.3)" }}>
                          <Zap size={13} fill="currentColor" /> Quick Translate
                        </button>
                        <button onClick={() => { setSourceText(audioTranscript); setActiveTab("text"); aiTranslate(audioTranscript); }} className="snap-btn snap-btn-primary snap-btn-sm" style={{ background: "var(--grad-purple)" }}>
                          <Sparkles size={13} /> AI Translate
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ══ IMAGE TAB ══════════════════════════════════════ */}
              {activeTab === "image" && (
                <div style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", overflow: "hidden" }}>
                  <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

                    {/* Target Language */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", flexShrink: 0 }}>Translate to:</p>
                      <LangSelector value={targetLang} onChange={setTargetLang} options={TARGET_LANGS} id="img-target-lang" />
                    </div>

                    {/* Preview area (click to upload) */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        width: "100%", minHeight: 200, borderRadius: 16,
                        border: `2px dashed ${imagePreview ? "rgba(124,58,237,0.35)" : "var(--border-1)"}`,
                        cursor: "pointer", display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", gap: 10,
                        background: imagePreview ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.02)",
                        overflow: "hidden", transition: "border-color 0.2s", position: "relative"
                      }}
                      className="hover:border-purple-500/50"
                    >
                      {imagePreview ? (
                        <>
                          <img src={imagePreview} alt="preview" style={{ maxWidth: "100%", maxHeight: 280, borderRadius: 10, objectFit: "contain" }} />
                          {/* Change image overlay */}
                          <div style={{
                            position: "absolute", bottom: 10, right: 10,
                            background: "rgba(0,0,0,0.6)", borderRadius: 8, padding: "4px 10px",
                            fontSize: 11, fontWeight: 600, color: "#fff", backdropFilter: "blur(4px)"
                          }}>
                            Click to change
                          </div>
                        </>
                      ) : (
                        <>
                          <ImageIcon size={36} style={{ color: "var(--text-faint)" }} />
                          <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>Click to browse image</p>
                          <p style={{ fontSize: 11, color: "var(--text-faint)" }}>PNG · JPG · WEBP · up to 10 MB</p>
                        </>
                      )}
                    </div>

                    {/* Hidden file inputs */}
                    {/* Browse file */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={e => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setImageFile(f);
                          setImagePreview(URL.createObjectURL(f));
                          handleImageScan(f);
                        }
                      }}
                    />
                    {/* Camera capture */}
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      style={{ display: "none" }}
                      onChange={e => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setImageFile(f);
                          setImagePreview(URL.createObjectURL(f));
                          handleImageScan(f);
                        }
                      }}
                    />

                    {/* Action row: upload + camera */}
                    {!imagePreview && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          style={{
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            padding: "12px 16px", borderRadius: 14, border: "1.5px solid var(--border-1)",
                            background: "var(--bg-hover)", cursor: "pointer", fontSize: 13, fontWeight: 700,
                            color: "var(--text-secondary)", transition: "all 0.2s"
                          }}
                          className="hover:border-purple-500/40 hover:text-purple-400"
                        >
                          <ImageIcon size={15} /> Upload File
                        </button>
                        <button
                          onClick={() => {
                            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
                            if (isMobile || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                              cameraInputRef.current?.click();
                            } else {
                              openWebcam();
                            }
                          }}
                          style={{
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            padding: "12px 16px", borderRadius: 14, border: "1.5px solid rgba(124,58,237,0.3)",
                            background: "rgba(124,58,237,0.08)", cursor: "pointer", fontSize: 13, fontWeight: 700,
                            color: "var(--purple-400)", transition: "all 0.2s"
                          }}
                          className="hover:bg-purple-500/15"
                        >
                          <Camera size={15} /> Take Photo
                        </button>
                      </div>
                    )}

                    {/* Reset + Scan buttons when image is loaded */}
                    {imageFile && (
                      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 10 }}>
                        <button
                          onClick={() => { setImageFile(null); setImagePreview(null); clearResults(); }}
                          style={{
                            padding: "12px 16px", borderRadius: 14, border: "1px solid var(--border-1)",
                            background: "transparent", cursor: "pointer", color: "var(--text-muted)",
                            fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6,
                            transition: "all 0.2s"
                          }}
                          className="hover:text-rose-400 hover:border-rose-500/30"
                        >
                          <Trash2 size={14} /> Clear
                        </button>
                        <button
                          onClick={handleImageScan}
                          disabled={scanningImage}
                          style={{
                            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                            padding: "12px 20px", borderRadius: 14, border: "none",
                            background: "var(--grad-purple)", cursor: scanningImage ? "not-allowed" : "pointer",
                            fontSize: 14, fontWeight: 800, color: "#fff",
                            boxShadow: "0 6px 20px rgba(124,58,237,0.35)", transition: "all 0.2s",
                            opacity: scanningImage ? 0.7 : 1
                          }}
                        >
                          {scanningImage
                            ? <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Scanning image...</>
                            : <><Zap size={15} fill="currentColor" /> {t.scanImage || "Scan & Translate"}</>
                          }
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ── History Sidebar ── */}
            <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ padding: 18, borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Clock size={13} style={{ color: "var(--purple-400)" }} />
                    <h3 style={{ fontSize: 13, fontWeight: 800, color: "var(--text-primary)" }}>{t.translationHistory || "History"}</h3>
                  </div>
                  <span style={{ fontSize: 11, background: "var(--bg-hover)", padding: "2px 7px", borderRadius: 6, color: "var(--text-muted)", fontWeight: 700 }}>{history.length}</span>
                </div>

                {history.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <Languages size={26} style={{ color: "var(--text-faint)", marginBottom: 8 }} />
                    <p style={{ fontSize: 12, color: "var(--text-faint)" }}>{t.noTranslationHistory || "No history yet."}</p>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 480, overflowY: "auto" }} className="no-scrollbar">
                    {history.map(entry => (
                      <div key={entry.id} style={{
                        padding: 12, borderRadius: 12,
                        border: `1px solid ${selectedHistory === entry.id ? "rgba(124,58,237,0.35)" : "var(--border-1)"}`,
                        background: selectedHistory === entry.id ? "rgba(124,58,237,0.07)" : "var(--bg-hover)",
                        transition: "all 0.2s"
                      }} className="hover:border-purple-500/25">
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                          <div style={{ display: "flex", gap: 5 }}>
                            <ModeBadge mode={entry.mode} />
                            <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 5, background: "rgba(255,255,255,0.05)", color: "var(--text-faint)", fontWeight: 700 }}>
                              {entry.sourceLang?.slice(0,2).toUpperCase()}→{entry.targetCode?.slice(0,2).toUpperCase()}
                            </span>
                          </div>
                          <button onClick={() => deleteHistory(entry.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)", padding: 2 }} className="hover:text-rose-400">
                            <X size={11} />
                          </button>
                        </div>
                        <p style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: 3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {entry.sourceText}
                        </p>
                        <p style={{ fontSize: 10, color: "var(--text-faint)", fontStyle: "italic", marginBottom: 8, display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          → {entry.translation}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <p style={{ fontSize: 10, color: "var(--text-faint)" }}>
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                          <button onClick={() => loadHistory(entry)} style={{ fontSize: 10, padding: "2px 7px", borderRadius: 6, background: "rgba(124,58,237,0.1)", color: "var(--purple-400)", border: "none", cursor: "pointer", fontWeight: 700 }} className="hover:bg-purple-500/20">
                            Load
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tips */}
              <div style={{ padding: 14, borderRadius: 14, background: "linear-gradient(135deg,rgba(124,58,237,0.07) 0%,rgba(16,185,129,0.04) 100%)", border: "1px solid rgba(124,58,237,0.12)" }}>
                <p style={{ fontSize: 11, fontWeight: 800, color: "var(--purple-400)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>
                  💡 Tips
                </p>
                {[
                  ["⚡", "Quick Translate — gratis, instan"],
                  ["✨", "AI Translate — akurat + romanization + note"],
                  ["📚", "Academic Mode → istilah formal"],
                  ["⇄", "Swap bahasa setelah translate"],
                  ["🎙️", "Tab Audio → bicara langsung"],
                ].map(([icon, tip], i) => (
                  <p key={i} style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 5, display: "flex", gap: 6 }}>
                    <span>{icon}</span> {tip}
                  </p>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* ── Custom Webcam Capture Modal for Desktop ── */}
      {isWebcamOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16
        }}>
          <div style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-1)",
            borderRadius: 24, padding: 24, width: "100%", maxWidth: 640,
            display: "flex", flexDirection: "column", gap: 16,
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)", position: "relative"
          }} className="fade-in-up">
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Camera size={18} style={{ color: "var(--purple-400)" }} />
                <h3 style={{ fontSize: 16, fontWeight: 800 }}>Capture Document</h3>
              </div>
              <button
                onClick={closeWebcam}
                style={{
                  background: "var(--bg-hover)", border: "none", cursor: "pointer",
                  width: 32, height: 32, borderRadius: "50%", display: "flex",
                  alignItems: "center", justifyContent: "center", color: "var(--text-muted)",
                  transition: "all 0.2s"
                }}
                className="hover:text-rose-400"
              >
                <X size={16} />
              </button>
            </div>

            {/* Video preview */}
            <div style={{
              width: "100%", height: 360, borderRadius: 16, overflow: "hidden",
              background: "#000", position: "relative", display: "flex",
              alignItems: "center", justifyContent: "center", border: "1.5px solid var(--border-1)"
            }}>
              {webcamError ? (
                <div style={{ textAlign: "center", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <AlertCircle size={36} style={{ color: "var(--rose-400)" }} />
                  <p style={{ fontSize: 14, color: "var(--rose-400)" }}>{webcamError}</p>
                  <button
                    onClick={openWebcam}
                    className="snap-btn snap-btn-secondary snap-btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    Retry
                  </button>
                </div>
              ) : !webcamStream ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%",
                    border: "3px solid rgba(124,58,237,0.2)", borderTop: "3px solid var(--purple-400)",
                    animation: "spin 0.8s linear infinite"
                  }} />
                  <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Initializing camera...</p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  playsInline
                  muted
                />
              )}
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
              <button
                onClick={closeWebcam}
                className="snap-btn snap-btn-secondary"
                style={{ padding: "12px 24px", borderRadius: 16 }}
              >
                Cancel
              </button>
              {webcamStream && (
                <button
                  onClick={capturePhoto}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "12px 28px", borderRadius: 16, border: "none",
                    background: "var(--grad-purple)", cursor: "pointer",
                    fontSize: 14, fontWeight: 800, color: "#fff",
                    boxShadow: "0 6px 20px rgba(124,58,237,0.35)", transition: "all 0.2s"
                  }}
                  className="hover:scale-[1.02]"
                >
                  <Camera size={16} /> Capture & Translate
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulseDot { 0%,100%{opacity:.4}50%{opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)} }
        .fade-in-up { animation: fadeInUp 0.3s ease; }
      `}</style>
    </div>
  );
}
