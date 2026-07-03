"use client";
import { useState, useRef, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { Send, Bot, User, RefreshCw, Smile, Plus, MessageCircle, Loader2, AlertTriangle, Trash2, Sparkles } from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useAuthStore } from "@/store/auth-store";
import { useNotificationStore } from "@/store/notification-store";
import { useModelStore } from "@/store/model-store";
import { t } from "@/lib/translations";

const QUICK = [
  "Jelaskan cara kerja Neural Network",
  "Latihan soal Kalkulus Integral",
  "Simulasi tanya jawab tentang Pancasila",
  "Bantu persiapkan presentasi Machine Learning"
];
const EMOJIS = ["😊", "💡", "🔥", "🚀", "🤔", "📚", "✅", "👍", "🌟", "💻"];

export default function StudyBuddyPage() {
  const { lang } = useLangStore();
  const { user } = useAuthStore();
  const isEN = lang === "EN";

  const addNotification = useNotificationStore(s => s.addNotification);
  const aiQuotaExceeded = useNotificationStore(s => s.aiQuotaExceeded);
  const setAIQuotaExceeded = useNotificationStore(s => s.setAIQuotaExceeded);

  const fireQuotaNotif = () => addNotification({
    title: isEN ? "⚠️ AI Quota Exceeded" : "⚠️ Kuota AI Habis",
    desc: isEN
      ? "Free API limit reached. Update your API key or wait a few minutes."
      : "Batas API gratis tercapai. Update API key atau tunggu beberapa menit.",
    icon: AlertTriangle,
    color: "#f59e0b",
    href: "/learning/study-buddy"
  });

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [dynamicQuickReplies, setDynamicQuickReplies] = useState(QUICK);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const skipLoadRef = useRef(false);

  const INIT_MSG = { id: "init", role: "assistant", content: t(lang, "sb_init_msg") };

  useEffect(() => {
    const fetchConvs = async () => {
      try {
        const res = await fetch("/api/chat/conversations");
        if (res.ok) setConversations(await res.json());
      } catch (e) { console.error(e); }
    };
    fetchConvs();

    // Check for imported summary from Summarizer
    const importedSummary = sessionStorage.getItem("sb_import_summary");
    if (importedSummary) {
      setTimeout(() => {
        setInput((isEN ? "Please explain this summary further:\n\n" : "Tolong jelaskan ringkasan ini lebih lanjut:\n\n") + importedSummary);
        sessionStorage.removeItem("sb_import_summary");
      }, 500);
    }
  }, [isEN]);

  useEffect(() => {
    if (skipLoadRef.current) {
      skipLoadRef.current = false;
      return;
    }
    
    if (activeId === null) {
      setMessages([INIT_MSG]);
      return;
    }

    const load = async () => {
      setLoadingHistory(true);
      try {
        const res = await fetch(`/api/chat/messages?conversationId=${activeId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.length > 0 ? data : [INIT_MSG]);
        }
      } catch (e) { console.error(e); }
      finally { setLoadingHistory(false); }
    };
    load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const newChat = () => {
    setActiveId(null);
    setMessages([INIT_MSG]);
    inputRef.current?.focus();
  };

  const switchConv = (id) => {
    if (id === activeId) return;
    setActiveId(id);
  };

  const deleteConv = async (e, id) => {
    e.stopPropagation();
    if (!confirm(isEN ? "Delete this chat?" : "Hapus chat ini?")) return;
    try {
      const res = await fetch(`/api/chat/conversations?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== id));
        if (activeId === id) newChat();
      }
    } catch (err) { console.error(err); }
  };

  const send = async (eOrText, isQuick = false) => {
    if (!isQuick && eOrText) eOrText.preventDefault();
    const text = (isQuick ? eOrText : input).trim();
    if (!text || isLoading) return;

    if (aiQuotaExceeded) {
      fireQuotaNotif();
      return;
    }

    // Must be logged in to persist chat
    let currentConvId = activeId;
    if (!currentConvId && user) {
      try {
        const res = await fetch("/api/chat/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: text.substring(0, 50) }),
        });
        if (res.ok) {
          const newConv = await res.json();
          currentConvId = newConv.id;
          skipLoadRef.current = true;
          setActiveId(currentConvId);
          setConversations(prev => [newConv, ...prev]);
        }
      } catch (e) { console.error("Create conv failed:", e); }
    }

    const userMsg = { id: `u_${Date.now()}`, role: "user", content: text };
    const prevMsgs = messages.filter(m => m.id !== "init");
    setMessages([...prevMsgs, userMsg]);
    if (!isQuick) setInput("");
    setIsLoading(true);
    setShowEmoji(false);

    const apiMessages = [...prevMsgs, userMsg].map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: apiMessages, 
          conversationId: currentConvId,
          modelId: useModelStore.getState().model
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "UNKNOWN" }));
        if (res.status === 429 || errData.error === "QUOTA_EXCEEDED") {
          // Mark specific model as exhausted
          useModelStore.getState().setExhausted(useModelStore.getState().model, true);
          // Store quota state globally so future clicks fire instantly
          setAIQuotaExceeded(true);
          fireQuotaNotif();
          setMessages(prev => [...prev, {
            id: `err_${Date.now()}`,
            role: "assistant",
            content: isEN
              ? "⚠️ **AI quota exceeded.** The free API limit has been reached. Please try again in a few minutes or contact admin to upgrade the quota."
              : "⚠️ **Kuota AI habis.** Batas penggunaan API gratis sudah tercapai. Coba lagi beberapa menit lagi atau hubungi admin untuk upgrade kuota."
          }]);
        } else {
          addNotification({
            title: isEN ? "❌ AI Error" : "❌ AI Error",
            desc: errData.message || (isEN ? "Something went wrong. Please try again." : "Terjadi kesalahan. Silakan coba lagi."),
            icon: AlertTriangle,
            color: "#f43f5e",
            href: "/learning/study-buddy"
          });
          setMessages(prev => [...prev, {
            id: `err_${Date.now()}`,
            role: "assistant",
            content: isEN ? "❌ AI error. Please try again." : "❌ AI error. Silakan coba lagi."
          }]);
        }
        return;
      }

      useModelStore.getState().setExhausted(useModelStore.getState().model, false);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      setMessages(prev => [...prev, { id: `a_${Date.now()}`, role: "assistant", content: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiText += decoder.decode(value, { stream: true });
        setMessages(prev => {
          const copy = [...prev];
          copy[copy.length - 1] = { ...copy[copy.length - 1], content: aiText };
          return copy;
        });
      }

      // Strip SUGGESTION block from displayed text
      if (aiText.includes("SUGGESTION:")) {
        const [mainText, suggStr] = aiText.split("SUGGESTION:");
        const suggs = (suggStr || "").split("|").map(s => s.replace(/[\[\]]/g, "").trim()).filter(Boolean);
        if (suggs.length > 0) setDynamicQuickReplies(suggs);
        setMessages(prev => {
          const copy = [...prev];
          copy[copy.length - 1] = { ...copy[copy.length - 1], content: mainText.trim() };
          return copy;
        });
      }
    } catch (e) {
      console.error("Chat error:", e);
      addNotification({
        title: isEN ? "❌ Connection Error" : "❌ Koneksi Bermasalah",
        desc: isEN ? "Could not reach the AI. Check your internet connection." : "Tidak bisa menghubungi AI. Periksa koneksi internet.",
        icon: AlertTriangle,
        color: "#f43f5e",
        href: "/learning/study-buddy"
      });
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        role: "assistant",
        content: isEN ? "❌ Connection error. Please try again." : "❌ Koneksi bermasalah. Silakan coba lagi."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <Topbar title="AI Study Buddy" subtitle="Universal Learning Assistant" />
      <div className="page-scroll">
        <div style={{ display: "flex", height: "calc(100dvh - 120px)", padding: "clamp(8px,2vw,16px) clamp(12px,3vw,24px)", gap: "clamp(12px,2vw,20px)" }}>

          {/* ── History Sidebar ── */}
          <div style={{
            width: "clamp(220px,22vw,280px)", flexShrink: 0, borderRadius: 24,
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
            display: "flex", flexDirection: "column", overflow: "hidden"
          }} className="hidden lg:flex">
            <div style={{ padding: 16, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <button onClick={newChat} style={{
                width: "100%", padding: "12px 16px", borderRadius: 14,
                background: "var(--grad-purple)", border: "none", color: "#fff",
                fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center",
                justifyContent: "center", gap: 8, cursor: "pointer", boxShadow: "0 4px 12px rgba(139, 92, 246, 0.25)"
              }}>
                <Plus size={16} /> {isEN ? "New Chat" : "Chat Baru"}
              </button>
            </div>

            <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "12px 8px" }}>
              <p style={{ fontSize: 10, fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 8px", textTransform: "uppercase", letterSpacing: "0.12em" }}>
                {isEN ? "History" : "Riwayat"}
              </p>
              {conversations.length === 0
                ? <p style={{ fontSize: 12, color: "var(--text-faint)", textAlign: "center", padding: 20 }}>{isEN ? "No chats yet" : "Belum ada riwayat"}</p>
                : conversations.map(c => (
                  <div key={c.id} style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                    <button onClick={() => switchConv(c.id)} style={{
                      flex: 1, display: "flex", alignItems: "center", gap: 10,
                      padding: "12px 14px", borderRadius: 12, border: "none",
                      background: activeId === c.id ? "rgba(139,92,246,0.12)" : "transparent",
                      color: activeId === c.id ? "#fff" : "rgba(255,255,255,0.85)",
                      fontSize: 13, fontWeight: activeId === c.id ? 600 : 500,
                      cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                      minWidth: 0, borderLeft: activeId === c.id ? "3px solid #8b5cf6" : "3px solid transparent"
                    }} className="hover:bg-white/5">
                      <MessageCircle size={14} style={{ flexShrink: 0, opacity: 0.6 }} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</span>
                    </button>
                    <button 
                      onClick={(e) => deleteConv(e, c.id)}
                      style={{
                        padding: "8px", borderRadius: "10px", background: "transparent", border: "none",
                        color: "var(--text-faint)", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center"
                      }}
                      className="hover:bg-rose-500/20 hover:text-rose-400"
                      title={isEN ? "Delete chat" : "Hapus chat"}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              }
            </div>
          </div>

          {/* ── Chat Area ── */}
          <div style={{
            flex: 1, borderRadius: 24, background: "rgba(15,15,25,0.7)",
            border: "1px solid rgba(255,255,255,0.06)", display: "flex",
            flexDirection: "column", overflow: "hidden"
          }}>
            {/* Header */}
            <div style={{
              padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "rgba(0,0,0,0.3)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(244,63,94,0.2)", border: "1px solid rgba(244,63,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Bot size={18} color="var(--rose-400)" />
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 6, color: "#fff" }}>
                    SNAP Study Buddy <Sparkles size={14} color="var(--text-faint)" />
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "block" }} />
                    <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>Online • 2.5 Flash • Powered by Gemini</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={newChat} className="lg:hidden snap-btn snap-btn-ghost snap-btn-sm"><Plus size={14} /></button>
                <button onClick={newChat} className="snap-btn snap-btn-ghost snap-btn-sm" style={{ gap: 6 }}>
                  <RefreshCw size={12} /> {t(lang, "sb_reset")}
                </button>
              </div>
            </div>



            {/* Messages */}
            <div className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "clamp(12px,2vw,20px) clamp(12px,2vw,24px)", display: "flex", flexDirection: "column", gap: 20 }}>
              {loadingHistory ? (
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, color: "var(--text-faint)" }}>
                  <Loader2 size={28} style={{ animation: "spin 1s linear infinite" }} />
                  <span style={{ fontSize: 13 }}>{isEN ? "Loading history..." : "Memuat riwayat..."}</span>
                </div>
              ) : messages.map((m) => (
                <div key={m.id} style={{ display: "flex", gap: 12, flexDirection: m.role === "user" ? "row-reverse" : "row", alignItems: "flex-end" }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: 10, flexShrink: 0,
                    background: m.role === "user" ? "var(--grad-purple)" : "var(--grad-rose)",
                    display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"
                  }}>
                    {m.role === "user"
                      ? (user?.avatar ? <img src={user.avatar} alt="me" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <User size={14} color="#fff" />)
                      : <Bot size={14} color="#fff" />}
                  </div>
                  <div style={{
                    maxWidth: "75%", padding: "12px 16px", borderRadius: 18,
                    background: m.role === "user" ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.05)",
                    border: `1px solid ${m.role === "user" ? "rgba(139,92,246,0.25)" : "rgba(255,255,255,0.07)"}`,
                    color: "#fff", fontSize: 14, lineHeight: 1.6
                  }}>
                    <div dangerouslySetInnerHTML={{ __html: m.content.replace(/\n/g, "<br/>").replace(/\*\*(.*?)\*\*/g, "<b>$1</b>") }} />
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
                  <div style={{ width: 30, height: 30, borderRadius: 10, background: "var(--grad-rose)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Bot size={14} color="#fff" />
                  </div>
                  <div style={{ padding: "12px 18px", borderRadius: 18, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 5 }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--rose-400)", animation: `typingBounce 0.6s infinite alternate ${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            <div style={{ padding: "0 20px 10px" }}>
              {showEmoji && (
                <div style={{ display: "flex", gap: 6, padding: 8, background: "rgba(0,0,0,0.4)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)", marginBottom: 8, flexWrap: "wrap" }}>
                  {EMOJIS.map(e => <button key={e} onClick={() => setInput(p => p + e)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", padding: "2px 4px" }}>{e}</button>)}
                </div>
              )}
              <div style={{ display: "flex", gap: 10, overflowX: "auto" }} className="no-scrollbar">
                {dynamicQuickReplies.map(q => (
                  <button key={q} onClick={() => send(q, true)} style={{
                    padding: "8px 16px", borderRadius: 20, background: "rgba(255,255,255,0.1)",
                    border: "1px solid rgba(255,255,255,0.15)", color: "#fff",
                    fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", cursor: "pointer", transition: "all 0.15s"
                  }} className="hover:bg-white/20 hover:border-white/30">{q}</button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div style={{ padding: "0 20px 20px" }}>
              <form onSubmit={send} style={{ display: "flex", gap: 10, padding: "8px 8px 8px 16px", borderRadius: 24, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.12)", alignItems: "center" }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(244,63,94,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                   <Bot size={14} color="var(--rose-400)" />
                </div>
                <input
                  ref={inputRef}
                  style={{ flex: 1, background: "transparent", border: "none", color: "#fff", fontSize: 14, outline: "none" }}
                  placeholder={isEN ? "Ask study buddy anything..." : "Tanya study buddy apa saja..."}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  disabled={isLoading}
                />
                <button type="button" onClick={() => {}} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", padding: "0 4px", flexShrink: 0 }} className="hover:text-white">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                </button>
                <button type="button" onClick={() => setShowEmoji(p => !p)} style={{ background: "none", border: "none", color: showEmoji ? "#fff" : "rgba(255,255,255,0.4)", cursor: "pointer", padding: "0 4px", flexShrink: 0 }} className="hover:text-white">
                  <Smile size={18} />
                </button>
                <button type="submit" disabled={!input.trim() || isLoading} style={{
                  width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                  background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center", color: input.trim() && !isLoading ? "#fff" : "rgba(255,255,255,0.3)",
                  cursor: input.trim() && !isLoading ? "pointer" : "not-allowed", transition: "all 0.2s"
                }} className={input.trim() && !isLoading ? "hover:bg-white/10" : ""}>
                  {isLoading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={15} style={{ transform: "translateX(-1px) translateY(1px)" }} />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes typingBounce {
          from { transform: translateY(0); opacity: 0.3; }
          to   { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
