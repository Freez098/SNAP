"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Topbar from "@/components/shared/Topbar";
import { 
  Plus, Brain, Trash2, Loader2, Search, 
  RotateCw, ChevronLeft, ChevronRight, Sparkles, Zap, X,
  Play, BookOpen, Layers, Upload, FileText, CheckCircle,
  TrendingUp, Star
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

function FlashcardsContent() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const langLabel = lang === "ZH" ? "CHINESE" : (lang === "ID" ? "INDONESIAN" : "ENGLISH");
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  
  const [newCard, setNewCard] = useState({ question: "", answer: "" });
  const [aiTopic, setAiTopic] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fileInputRef = useRef(null);

  // Study Mode State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const searchParams = useSearchParams();
  const [fromExplainerNotice, setFromExplainerNotice] = useState("");

  const fetchCards = async () => {
    try {
      const res = await fetch("/api/learning/flashcards");
      if (res.ok) {
        const d = await res.json();
        setCards(d.flashcards);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCards(); }, []);

  // Auto-trigger from Explainer page
  useEffect(() => {
    const topicParam = searchParams.get("fromExplainer");
    if (topicParam) {
      setFromExplainerNotice(topicParam);
      setAiTopic(topicParam);
      setShowAIModal(true);
      // Auto-generate after a short delay
      const timer = setTimeout(() => {
        handleAutoGenerate(topicParam);
      }, 600);
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleAutoGenerate = async (topic) => {
    if (!topic) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/learning/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_ai", topic, lang: langLabel }),
      });
      if (res.ok) {
        await fetchCards();
        setShowAIModal(false);
        setAiTopic("");
        setFromExplainerNotice("");
      }
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/learning/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCard),
      });
      if (res.ok) {
        await fetchCards();
        setShowAddModal(false);
        setNewCard({ question: "", answer: "" });
      }
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setAiTopic(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleAIGenerate = async (e) => {
    e.preventDefault();
    if (!aiTopic && !selectedFile) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/learning/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "generate_ai", 
          topic: aiTopic,
          hasFile: !!selectedFile,
          fileName: selectedFile?.name,
          lang: langLabel
        }),
      });
      if (res.ok) {
        await fetchCards();
        setShowAIModal(false);
        setAiTopic("");
        setSelectedFile(null);
      }
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch("/api/learning/flashcards", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchCards();
    } catch (e) { console.error(e); }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  return (
    <main style={{ flex: 1, background: "var(--bg-deep)", overflowY: "auto", position: "relative" }}>
      {/* Background Ambient Glow */}
      <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)", zIndex: 0, pointerEvents: "none" }} />

      <Topbar title={t.flashcardsTitle} subtitle={t.flashcardsSub} />

      {/* ── "From Explainer" Notice Banner ── */}
      {fromExplainerNotice && (
        <div className="fade-in-up" style={{
          margin: "12px 24px 0", padding: "12px 18px", borderRadius: 14,
          background: "linear-gradient(135deg,rgba(245,158,11,0.12),rgba(124,58,237,0.1))",
          border: "1px solid rgba(245,158,11,0.3)",
          display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: "var(--grad-amber)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Sparkles size={16} color="#fff" />
            </div>
            <div>
              <p style={{ fontSize: 12.5, fontWeight: 700, color: "#fff" }}>
                {generating ? "⚡ Generating flashcards from Explainer..." : "✅ Flashcards generated from Explainer!"}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>
                Topic: <span style={{ color: "var(--amber-400)", fontWeight: 600 }}>"{fromExplainerNotice}"</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setFromExplainerNotice("")}
            style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: 4, borderRadius: 6 }}
            className="hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div style={{ padding: "40px 24px", maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        
        {/* ── PREMIUM HEADER ── */}
        <div className="flex flex-col md:flex-row gap-6 md:justify-between md:items-end" style={{ marginBottom: "clamp(24px, 6vw, 50px)" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
               <Star size={14} className="text-purple-400" fill="currentColor" />
               <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--purple-400)", letterSpacing: "0.15em" }}>{t.advancedRecallSystem}</span>
            </div>
            <h2 className="font-display" style={{ fontSize: "clamp(28px, 5vw, 40px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.02em" }}>{t.masteryCenter}</h2>
            <p style={{ color: "var(--text-faint)", fontSize: "clamp(14px, 2vw, 16px)", marginTop: "4px" }}>{t.masteryCenterDesc}</p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button 
              onClick={() => setShowAIModal(true)}
              style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--purple-400)", borderRadius: "20px", padding: "12px 24px", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: "10px", transition: "all 0.3s" }}
              className="hover:bg-purple-500/20 hover:scale-105"
            >
              <Sparkles size={18} /> {t.aiScan}
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              style={{ background: "var(--grad-purple)", border: "none", borderRadius: "20px", color: "#fff", padding: "12px 24px", fontWeight: 800, cursor: "pointer", boxShadow: "0 10px 25px rgba(124,58,237,0.3)", transition: "all 0.3s" }}
              className="hover:scale-105"
            >
              {t.createCard}
            </button>
          </div>
        </div>

        {/* ── CENTRAL SIMULATION (REFINED) ── */}
        {cards.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "40px", marginBottom: "100px" }}>
             <div style={{ position: "relative", width: "100%", maxWidth: "650px" }}>
                {/* Visual Depth Stack */}
                <div style={{ position: "absolute", top: "15px", left: "15px", right: "-15px", bottom: "-15px", background: "rgba(255,255,255,0.02)", borderRadius: "40px", border: "1px solid var(--border-1)", zIndex: 0 }} />
                <div style={{ position: "absolute", top: "30px", left: "30px", right: "-30px", bottom: "-30px", background: "rgba(255,255,255,0.01)", borderRadius: "40px", border: "1px solid var(--border-1)", zIndex: -1 }} />

                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  style={{ perspective: "2500px", height: "420px", cursor: "pointer", position: "relative", zIndex: 1 }}
                >
                  <div style={{
                    width: "100%", height: "100%", transition: "transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                    transformStyle: "preserve-3d", transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    position: "relative"
                  }}>
                    {/* Front: Question */}
                    <div className="surface-glow" style={{
                      position: "absolute", width: "100%", height: "100%", backfaceVisibility: "hidden",
                      borderRadius: "40px", display: "flex", flexDirection: "column", alignItems: "center", 
                      justifyContent: "center", padding: "60px", textAlign: "center",
                      boxShadow: "0 30px 60px rgba(0,0,0,0.6)"
                    }}>
                      <div style={{ position: "absolute", top: "40px", left: "40px", color: "var(--purple-400)", opacity: 0.6 }}><Layers size={28} /></div>
                      <p style={{ fontSize: "32px", fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: "-0.01em" }}>{cards[currentIndex]?.question}</p>
                      <div style={{ position: "absolute", bottom: "40px", display: "flex", alignItems: "center", gap: "8px" }}>
                         <RotateCw size={14} className="text-faint animate-spin-slow" />
                         <span style={{ fontSize: "11px", color: "var(--text-faint)", fontWeight: 900, letterSpacing: "0.15em" }}>{t.clickToAnalyze}</span>
                      </div>
                    </div>
                    {/* Back: Answer */}
                    <div style={{
                      position: "absolute", width: "100%", height: "100%", backfaceVisibility: "hidden",
                      background: "var(--grad-purple)", borderRadius: "40px",
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px", textAlign: "center",
                      transform: "rotateY(180deg)", color: "#fff", boxShadow: "0 40px 80px rgba(124,58,237,0.4)"
                    }}>
                      <div style={{ position: "absolute", top: "40px", left: "40px", color: "rgba(255,255,255,0.5)" }}><Brain size={28} /></div>
                      <p style={{ fontSize: "24px", fontWeight: 700, lineHeight: 1.6 }}>{cards[currentIndex]?.answer}</p>
                      
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          const card = cards[currentIndex];
                          if (!card) return;
                          try {
                            const res = await fetch("/api/economy/rewards", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ actionType: "FLASHCARD_MASTERED" })
                            });
                            if (res.ok) {
                              alert("🎉 Flashcard dikuasai! +2 SNAP Coins.");
                              handleDelete(card.id);
                            }
                          } catch (err) { console.error(err); }
                        }}
                        style={{
                          marginTop: "24px",
                          padding: "10px 22px",
                          borderRadius: "20px",
                          background: "rgba(255,255,255,0.16)",
                          border: "1px solid rgba(255,255,255,0.35)",
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: "13px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                          boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
                        }}
                      >
                        ✓ Tandai Dikuasai (+2 Koin)
                      </button>

                      <p style={{ position: "absolute", bottom: "40px", fontSize: "11px", color: "rgba(255,255,255,0.5)", fontWeight: 900, letterSpacing: "0.15em" }}>{t.knowledgeSynced}</p>
                    </div>
                  </div>
                </div>
             </div>

             {/* Controls */}
             <div style={{ display: "flex", alignItems: "center", gap: "clamp(16px, 6vw, 48px)" }}>
                <button onClick={prevCard} style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "0.2s" }} className="hover:bg-white/10 hover:scale-110">
                   <ChevronLeft size={32} />
                </button>
                <div style={{ textAlign: "center" }}>
                   <p style={{ fontSize: "22px", fontWeight: 900, color: "#fff" }}>{currentIndex + 1} <span style={{ color: "var(--text-faint)", fontWeight: 700 }}>/ {cards.length}</span></p>
                   <div style={{ width: "100px", height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", marginTop: "8px", overflow: "hidden" }}>
                      <div style={{ width: `${((currentIndex + 1) / cards.length) * 100}%`, height: "100%", background: "var(--grad-purple)", transition: "width 0.3s" }} />
                   </div>
                </div>
                <button onClick={nextCard} style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "0.2s" }} className="hover:bg-white/10 hover:scale-110">
                   <ChevronRight size={32} />
                </button>
             </div>
          </div>
        ) : (
          <div className="surface-glow" style={{ padding: "120px", textAlign: "center", borderRadius: "40px", marginBottom: "60px", borderStyle: "dashed", borderWidth: "2px" }}>
             <Layers size={56} className="text-purple-500/20 mb-4" style={{ margin: "0 auto 20px" }} />
             <h3 style={{ fontSize: "22px", fontWeight: 800, color: "#fff" }}>{t.readyForEnlightenment}</h3>
             <p style={{ color: "var(--text-faint)", marginTop: "10px", fontSize: "16px" }}>{t.uploadMaterials}</p>
          </div>
        )}

        {/* ── REFINED LIBRARY GRID ── */}
        <div style={{ borderTop: "1px solid var(--border-1)", paddingTop: "60px" }}>
           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}>
              <h3 className="font-display" style={{ fontSize: "24px", fontWeight: 800, color: "#fff" }}>{t.libraryCollection}</h3>
              <div style={{ padding: "6px 16px", background: "rgba(255,255,255,0.05)", borderRadius: "99px", fontSize: "11px", fontWeight: 800, color: "var(--text-faint)" }}>
                 {cards.length} {t.archivedCards}
              </div>
           </div>
           
           <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "28px" }}>
              {cards.map((card, idx) => (
                <div 
                  key={card.id} 
                  onClick={() => { setCurrentIndex(idx); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  style={{ 
                    padding: "32px", borderRadius: "28px", background: idx === currentIndex ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.03)", 
                    border: `1px solid ${idx === currentIndex ? "var(--purple-400)" : "var(--border-1)"}`,
                    cursor: "pointer", transition: "all 0.3s", position: "relative", overflow: "hidden"
                  }}
                  className="hover:translate-y-[-5px] hover:!bg-white/5"
                >
                   <div style={{ position: "absolute", top: 0, left: 0, width: "4px", height: "100%", background: idx === currentIndex ? "var(--purple-400)" : "transparent" }} />
                   <p style={{ fontSize: "16px", fontWeight: 700, color: "#fff", marginBottom: "16px", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{card.question}</p>
                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "10px", color: "var(--text-faint)", fontWeight: 800, letterSpacing: "0.05em" }}>FLASHCARD #{card.id}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(card.id); }}
                        style={{ background: "rgba(244,63,94,0.1)", border: "none", color: "var(--rose-400)", padding: "8px", borderRadius: "10px", cursor: "pointer", transition: "0.2s" }}
                        className="hover:bg-rose-500/20"
                      >
                        <Trash2 size={16} />
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Manual Modal (Premium) */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(15px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ width: "100%", maxWidth: "480px", background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: "40px", padding: "40px", boxShadow: "0 50px 100px rgba(0,0,0,0.7)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "32px" }}>
              <h3 style={{ fontSize: "26px", fontWeight: 900, color: "#fff", letterSpacing: "-0.02em" }}>{t.newKnowledgeCard}</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "var(--text-faint)", padding: "8px", borderRadius: "12px", cursor: "pointer" }}><X /></button>
            </div>
            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                 <label style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.05em" }}>{t.questionFront}</label>
                 <textarea required value={newCard.question} onChange={e => setNewCard({...newCard, question: e.target.value})} placeholder={t.whatIs} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", borderRadius: "20px", padding: "20px", color: "#fff", outline: "none", resize: "none", height: "120px", fontSize: "15px" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                 <label style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.05em" }}>{t.answerBack}</label>
                 <textarea required value={newCard.answer} onChange={e => setNewCard({...newCard, answer: e.target.value})} placeholder={t.theAnswerIs} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", borderRadius: "20px", padding: "20px", color: "#fff", outline: "none", resize: "none", height: "120px", fontSize: "15px" }} />
              </div>
              <button type="submit" disabled={saving} style={{ padding: "20px", borderRadius: "20px", background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 900, fontSize: "17px", cursor: "pointer", boxShadow: "0 20px 40px rgba(124,58,237,0.3)" }}>
                {saving ? <Loader2 className="animate-spin" /> : t.storeKnowledge}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Modal (Ultra-Premium) */}
      {showAIModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(15px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ width: "100%", maxWidth: "520px", background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: "40px", padding: "40px", boxShadow: "0 50px 100px rgba(0,0,0,0.7)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "32px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                 <div style={{ width: "52px", height: "52px", borderRadius: "16px", background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 20px rgba(124,58,237,0.3)" }}><Sparkles color="#fff" size={26} /></div>
                 <h3 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "-0.02em" }}>{t.aiDocumentScan}</h3>
              </div>
              <button onClick={() => setShowAIModal(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", color: "var(--text-faint)", padding: "8px", borderRadius: "12px", cursor: "pointer" }}><X /></button>
            </div>

            <form onSubmit={handleAIGenerate} style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              <div 
                onClick={() => fileInputRef.current.click()}
                style={{ 
                  border: "2px dashed var(--border-2)", borderRadius: "32px", padding: "50px 24px", 
                  textAlign: "center", cursor: "pointer", background: selectedFile ? "rgba(139,92,246,0.05)" : "rgba(255,255,255,0.02)",
                  transition: "all 0.3s"
                }}
                className="hover:border-purple-400 group"
              >
                 <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept=".pdf,.doc,.docx,.txt,image/*" />
                 {selectedFile ? (
                   <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
                      <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(52,211,153,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                         <CheckCircle size={32} className="text-emerald-400" />
                      </div>
                      <div>
                         <p style={{ color: "#fff", fontWeight: 800, fontSize: "16px" }}>{selectedFile.name}</p>
                         <p style={{ color: "var(--text-faint)", fontSize: "13px", fontWeight: 600 }}>{t.readyForAnalysis}</p>
                      </div>
                   </div>
                 ) : (
                   <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
                      <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                         <Upload size={32} className="text-purple-400 group-hover:scale-110 transition-transform" />
                      </div>
                      <div>
                         <p style={{ color: "#fff", fontWeight: 800, fontSize: "18px" }}>{t.uploadKnowledge}</p>
                         <p style={{ color: "var(--text-faint)", fontSize: "14px", fontWeight: 600 }}>{t.uploadDesc}</p>
                      </div>
                   </div>
                 )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                 <label style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.1em" }}>{t.specifyTopic}</label>
                 <input value={aiTopic} onChange={e => setAiTopic(e.target.value)} placeholder={t.topicPlaceholder} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", borderRadius: "20px", padding: "20px", color: "#fff", outline: "none", fontSize: "16px" }} />
              </div>

              <button type="submit" disabled={generating || (!aiTopic && !selectedFile)} style={{ padding: "22px", borderRadius: "22px", background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 900, fontSize: "18px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", transition: "all 0.3s", boxShadow: "0 20px 40px rgba(124,58,237,0.35)", opacity: (generating || (!aiTopic && !selectedFile)) ? 0.5 : 1 }}>
                {generating ? <Loader2 className="animate-spin" /> : <><Zap size={22} /> {t.initiateDeepScan}</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default function FlashcardsPage() {
  return (
    <Suspense fallback={<div style={{ flex: 1, background: "var(--bg-deep)", display: "flex", alignItems: "center", justifyContent: "center" }}><Loader2 className="animate-spin text-purple-400" size={32} /></div>}>
      <FlashcardsContent />
    </Suspense>
  );
}
