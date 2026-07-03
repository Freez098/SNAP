"use client";

import { Search, Bell, Menu, Globe, Zap, X, LayoutDashboard, Wallet, GraduationCap, Map, CreditCard, User, Settings, Sparkles, ChevronRight, BarChart3, Smartphone, Link2, CheckCircle2, Users, Timer } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppStore } from "@/store/app-store";
import { useLangStore } from "@/store/lang-store";
import { useAuthStore } from "@/store/auth-store";
import { useNotificationStore, translateNotif } from "@/store/notification-store";
import { useModelStore } from "@/store/model-store";
import { useFocusStore } from "@/store/focus-store";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { translations } from "@/lib/translations";

const SEARCH_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, category: "Main" },
  { label: "Smart Wallet", href: "/economy/wallet", icon: Wallet, category: "Economy" },
  { label: "AI Roadmap", href: "/learning/roadmap", icon: Map, category: "Learning" },
  { label: "Flashcards", href: "/learning/flashcards", icon: CreditCard, category: "Learning" },
  { label: "My Profile", href: "/dashboard/profile", icon: User, category: "Settings" },
  { label: "Connected Identities", href: "/dashboard/connected", icon: Link2, category: "Settings" },
  { label: "Summarizer AI", href: "/learning/summarizer", icon: Sparkles, category: "Learning" },
  { label: "Analytics", href: "/economy/analytics", icon: BarChart3, category: "Economy" },
  { label: "Focus Engine", href: "/focus", icon: Timer, category: "Productivity" },
];

export default function Topbar({ title, subtitle }) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar } = useAppStore();
  const { lang, toggleLang, initLang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const { model, setModel, exhaustedModels } = useModelStore();
  const user = useAuthStore((state) => state.user);
  const { showFloatingWidget, toggleFloatingWidget, state: focusState, timeLeft, snapCoins, fetchInitialData } = useFocusStore();

  // Sync snapCoins and other global productivity data on mount, page navigation, and periodically
  useEffect(() => {
    fetchInitialData();
    const interval = setInterval(fetchInitialData, 10000);
    return () => clearInterval(interval);
  }, [pathname, fetchInitialData]);
  
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [spotifyIsPlaying, setSpotifyIsPlaying] = useState(false);
  const notifRef = useRef(null);
  const modelRef = useRef(null);
  const spotifyRef = useRef(null);
  const searchInputRef = useRef(null);
  

  const { 
    notifications, 
    markAsRead, 
    markAllAsRead,
    addNotification,
    hasNotifiedSubs,
    setHasNotifiedSubs,
    removeNotification
  } = useNotificationStore();

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotifClick = (notif) => {
    removeNotification(notif.id);
    setShowNotifications(false);
    router.push(notif.href);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (modelRef.current && !modelRef.current.contains(event.target)) {
        setShowModels(false);
      }
      if (spotifyRef.current && !spotifyRef.current.contains(event.target)) {
        setShowSpotify(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync connection state and now playing
  useEffect(() => {
    const connected = localStorage.getItem("connected_spotify") === "true";
    setSpotifyConnected(connected);

    if (connected) {
      const fetchNowPlaying = async () => {
        try {
          const token = localStorage.getItem("spotify_access_token");
          if (!token) return;
          const res = await fetch("/api/spotify/now-playing", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setNowPlaying(data);
            setSpotifyIsPlaying(data.isPlaying);
          }
        } catch (e) {
          console.error(e);
        }
      };
      fetchNowPlaying();
      const interval = setInterval(fetchNowPlaying, 10000);
      return () => clearInterval(interval);
    } else {
      setNowPlaying(null);
      setSpotifyIsPlaying(false);
    }
  }, [pathname, showSpotify]);

  useEffect(() => {
    initLang();
  }, [initLang]);

  useEffect(() => {
    const checkSubscriptions = async () => {
      if (hasNotifiedSubs || !user) return;
      try {
        const res = await fetch("/api/economy/subscriptions");
        if (res.ok) {
          const data = await res.json();
          const subs = data.subscriptions || [];
          const now = new Date();
          
          let notified = false;
          subs.forEach(sub => {
            if (!sub.nextBillDate) return;
            const billDate = new Date(sub.nextBillDate);
            const daysLeft = Math.ceil((billDate - now) / 86400000);
            
            if (daysLeft <= 3) {
              let tTitle = "";
              let tDesc = "";
              if (lang === "ZH") {
                tTitle = "订阅账单";
                tDesc = daysLeft <= 0 
                  ? `${sub.name} 订阅已到期！请立即续费。`
                  : `${sub.name} 订阅将在 ${daysLeft} 天后到期。`;
              } else if (lang === "EN") {
                tTitle = "Subscription Bill";
                tDesc = daysLeft <= 0 
                  ? `${sub.name} subscription is due! Please renew immediately.`
                  : `${sub.name} subscription will be due in ${daysLeft} days.`;
              } else {
                tTitle = "Tagihan Langganan";
                tDesc = daysLeft <= 0 
                  ? `Langganan ${sub.name} sudah jatuh tempo! Segera lakukan perpanjangan.` 
                  : `Langganan ${sub.name} akan jatuh tempo dalam ${daysLeft} hari.`;
              }

              addNotification({
                title: tTitle,
                desc: tDesc,
                icon: Wallet,
                color: daysLeft <= 0 ? "#fb7185" : "#fbbf24",
                href: "/economy/subscriptions"
              });
              notified = true;
            }
          });
          
          if (!notified && subs.length > 0) {
            let sTitle = "";
            let sDesc = "";
            if (lang === "ZH") {
              sTitle = "状态良好";
              sDesc = "你今天的财务和学习日程都很安全！没有紧急账单。";
            } else if (lang === "EN") {
              sTitle = "Status Controlled";
              sDesc = "Your finances and study schedule are safe today! No urgent bills.";
            } else {
              sTitle = "Status Terkendali";
              sDesc = "Keuangan dan jadwal belajar Anda hari ini aman! Tidak ada tagihan mendesak.";
            }

            addNotification({
              title: sTitle,
              desc: sDesc,
              icon: CheckCircle2,
              color: "#34d399",
              href: "/dashboard"
            });
          }
          
          setHasNotifiedSubs(true);
        }
      } catch (err) {
        console.error("Gagal memuat subscriptions untuk notif:", err);
      }
    };
    
    checkSubscriptions();
  }, [user, hasNotifiedSubs, addNotification, setHasNotifiedSubs]);

  // Shortcut Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (showSearch) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
      setSearchQuery("");
    }
  }, [showSearch]);

  const filteredResults = SEARCH_ITEMS.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header style={{
        height: "70px", background: "rgba(10, 10, 18, 0.75)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center",
        justifyContent: "space-between", padding: "0 28px", position: "sticky", top: 0, zIndex: 100,
      }}>
        {/* Left Side */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div className="has-tooltip">
            <button onClick={toggleSidebar} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }} className="md:hidden">
              <Menu size={24} />
            </button>
            <div className="tooltip-content">
              <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
              Menu
            </div>
          </div>
          <div>
            <h1 style={{ fontSize: "16px", fontWeight: 800, color: "#fff", margin: 0 }}>{title}</h1>
            {subtitle && <p style={{ fontSize: "10px", color: "var(--text-faint)", margin: 0 }}>{subtitle}</p>}
          </div>
        </div>

        {/* ── CENTRAL SEARCH TRIGGER ── */}
        <div 
          onClick={() => setShowSearch(true)}
          style={{ flex: 1, maxWidth: "500px", margin: "0 40px", cursor: "pointer" }} 
          className="hidden md:flex"
        >
          <div style={{
            width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)",
            borderRadius: "14px", display: "flex", alignItems: "center", padding: "10px 16px",
            color: "var(--text-faint)", fontSize: "13px", gap: "12px", transition: "all 0.2s"
          }} className="hover:!bg-white/5">
            <Search size={16} />
            <span>{t.searchPlaceholder}</span>
            <div style={{ marginLeft: "auto", padding: "2px 6px", background: "rgba(255,255,255,0.08)", borderRadius: "6px", fontSize: "10px", fontWeight: 700 }}>⌘ K</div>
          </div>
        </div>

        {/* Right Side */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          
          {/* AI Model Selector */}
          <div style={{ position: "relative", paddingRight: "12px", borderRight: "1px solid var(--border-1)" }} className="hidden sm:block" ref={modelRef}>
            <button 
              onClick={() => setShowModels(!showModels)}
              style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", padding: "6px 12px", borderRadius: "10px", cursor: "pointer", transition: "all 0.2s" }}
              className="hover:bg-white/5"
            >
              <div style={{ 
                width: "8px", height: "8px", borderRadius: "50%", 
                background: exhaustedModels.includes(model) ? "var(--rose-400)" : "#34d399", 
                boxShadow: exhaustedModels.includes(model) ? "0 0 10px var(--rose-400)" : "0 0 10px #34d399" 
              }} />
              <span style={{ fontSize: "11px", fontWeight: 700, color: exhaustedModels.includes(model) ? "var(--rose-400)" : "var(--text-faint)", letterSpacing: "0.05em" }}>
                {model === "gemini-1.5-flash" ? "1.5 Flash" : 
                 model === "gemini-2.0-flash" ? "2.0 Flash" : 
                 model === "gemini-2.5-flash" ? "2.5 Flash" :
                 model === "claude-3-5-sonnet-20241022" ? "Claude 3.5" :
                 model === "claude-3-7-sonnet-20250219" ? "Claude 3.7" :
                 model === "gpt-4o-mini" ? "GPT-4o Mini" :
                 model === "gpt-4o" ? "GPT-4o" :
                 model === "deepseek-chat" ? "DeepSeek" :
                 (model === "groq:llama-3.3-70b-versatile" || model === "grok:llama-3.3-70b-versatile") ? "Grok" :
                 model.split("-").slice(0, 2).join(" ")}
              </span>
            </button>

            {showModels && (
              <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: "200px", background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: "16px", padding: "8px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)", zIndex: 50, display: "flex", flexDirection: "column", gap: "2px" }} className="animate-pop-out">
                {/* Grok */}
                <p style={{ fontSize: "9px", fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 2px", letterSpacing: "0.08em", textTransform: "uppercase" }}>⚡ Grok AI</p>
                {[
                  { id: "groq:llama-3.3-70b-versatile", label: "Grok (Llama 3)" },
                ].map(({ id: m, label }) => (
                    <button 
                      key={m}
                      onClick={() => { setModel(m); setShowModels(false); }}
                      style={{ 
                        width: "100%", padding: "8px 10px", textAlign: "left", 
                        background: model === m ? "rgba(139,92,246,0.15)" : "transparent", 
                        border: "none", borderRadius: "10px", cursor: "pointer", 
                        display: "flex", alignItems: "center", justifyContent: "space-between", 
                        color: exhaustedModels.includes(m) ? "var(--rose-400)" : (model === m ? "var(--purple-400)" : "var(--text-faint)"), 
                        transition: "all 0.2s" 
                      }}
                      className="hover:bg-white/5"
                    >
                      <span style={{ fontSize: "12px", fontWeight: model === m ? 800 : 600 }}>{label}</span>
                      {exhaustedModels.includes(m) ? (
                        <span style={{ fontSize: "9px", fontWeight: 900, background: "rgba(244,63,94,0.1)", padding: "2px 6px", borderRadius: "4px" }}>EXHAUSTED</span>
                      ) : (
                        model === m && <Zap size={12} />
                      )}
                    </button>
                ))}
                <div style={{ height: 1, background: "var(--border-1)", margin: "4px 0" }} />

                {/* Gemini */}
                <p style={{ fontSize: "9px", fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 2px", letterSpacing: "0.08em", textTransform: "uppercase" }}>🤖 Google Gemini</p>
                {["gemini-1.5-flash", "gemini-2.0-flash", "gemini-2.5-flash"].map((m) => (
                    <button 
                      key={m}
                      onClick={() => { setModel(m); setShowModels(false); }}
                      style={{ 
                        width: "100%", padding: "8px 10px", textAlign: "left", 
                        background: model === m ? "rgba(139,92,246,0.15)" : "transparent", 
                        border: "none", borderRadius: "10px", cursor: "pointer", 
                        display: "flex", alignItems: "center", justifyContent: "space-between", 
                        color: exhaustedModels.includes(m) ? "var(--rose-400)" : (model === m ? "var(--purple-400)" : "var(--text-faint)"), 
                        transition: "all 0.2s" 
                      }}
                      className="hover:bg-white/5"
                    >
                      <span style={{ fontSize: "12px", fontWeight: model === m ? 800 : 600 }}>
                        {m.replace('gemini-', '').replace('-flash', ' Flash')}
                      </span>
                      {exhaustedModels.includes(m) ? (
                        <span style={{ fontSize: "9px", fontWeight: 900, background: "rgba(244,63,94,0.1)", padding: "2px 6px", borderRadius: "4px" }}>EXHAUSTED</span>
                      ) : (
                        model === m && <Zap size={12} />
                      )}
                    </button>
                ))}

                {/* Claude */}
                <div style={{ height: 1, background: "var(--border-1)", margin: "4px 0" }} />
                <p style={{ fontSize: "9px", fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 2px", letterSpacing: "0.08em", textTransform: "uppercase" }}>🤖 Anthropic Claude</p>
                {[
                  { id: "claude-3-5-sonnet-20241022", label: "Claude 3.5 Sonnet" },
                  { id: "claude-3-7-sonnet-20250219", label: "Claude 3.7 Sonnet" },
                ].map(({ id: m, label }) => (
                    <button 
                      key={m}
                      onClick={() => { setModel(m); setShowModels(false); }}
                      style={{ 
                        width: "100%", padding: "8px 10px", textAlign: "left", 
                        background: model === m ? "rgba(139,92,246,0.15)" : "transparent", 
                        border: "none", borderRadius: "10px", cursor: "pointer", 
                        display: "flex", alignItems: "center", justifyContent: "space-between", 
                        color: model === m ? "var(--purple-400)" : "var(--text-faint)", 
                        transition: "all 0.2s" 
                      }}
                      className="hover:bg-white/5"
                    >
                      <span style={{ fontSize: "12px", fontWeight: model === m ? 800 : 600 }}>{label}</span>
                      {model === m && <Zap size={12} />}
                    </button>
                ))}

                {/* GPT */}
                <div style={{ height: 1, background: "var(--border-1)", margin: "4px 0" }} />
                <p style={{ fontSize: "9px", fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 2px", letterSpacing: "0.08em", textTransform: "uppercase" }}>🤖 OpenAI</p>
                {[
                  { id: "gpt-4o-mini", label: "GPT-4o Mini" },
                  { id: "gpt-4o", label: "GPT-4o" },
                ].map(({ id: m, label }) => (
                    <button 
                      key={m}
                      onClick={() => { setModel(m); setShowModels(false); }}
                      style={{ 
                        width: "100%", padding: "8px 10px", textAlign: "left", 
                        background: model === m ? "rgba(139,92,246,0.15)" : "transparent", 
                        border: "none", borderRadius: "10px", cursor: "pointer", 
                        display: "flex", alignItems: "center", justifyContent: "space-between", 
                        color: model === m ? "var(--purple-400)" : "var(--text-faint)", 
                        transition: "all 0.2s" 
                      }}
                      className="hover:bg-white/5"
                    >
                      <span style={{ fontSize: "12px", fontWeight: model === m ? 800 : 600 }}>{label}</span>
                      {model === m && <Zap size={12} />}
                    </button>
                ))}

                {/* DeepSeek */}
                <div style={{ height: 1, background: "var(--border-1)", margin: "4px 0" }} />
                <p style={{ fontSize: "9px", fontWeight: 800, color: "var(--text-faint)", padding: "4px 8px 2px", letterSpacing: "0.08em", textTransform: "uppercase" }}>🤖 DeepSeek</p>
                {[
                  { id: "deepseek-chat", label: "DeepSeek V3" },
                ].map(({ id: m, label }) => (
                    <button 
                      key={m}
                      onClick={() => { setModel(m); setShowModels(false); }}
                      style={{ 
                        width: "100%", padding: "8px 10px", textAlign: "left", 
                        background: model === m ? "rgba(139,92,246,0.15)" : "transparent", 
                        border: "none", borderRadius: "10px", cursor: "pointer", 
                        display: "flex", alignItems: "center", justifyContent: "space-between", 
                        color: model === m ? "var(--purple-400)" : "var(--text-faint)", 
                        transition: "all 0.2s" 
                      }}
                      className="hover:bg-white/5"
                    >
                      <span style={{ fontSize: "12px", fontWeight: model === m ? 800 : 600 }}>{label}</span>
                      {model === m && <Zap size={12} />}
                    </button>
                ))}
              </div>
            )}
          </div>

          {/* Lang Toggle */}
          <div className="has-tooltip">
            <button onClick={toggleLang} style={{ background: "transparent", border: "1px solid var(--border-1)", borderRadius: "10px", padding: "6px 12px", color: "#fff", fontSize: "12px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px", transition: "all 0.2s" }} className="hover:bg-white/5">
              <Globe size={14} className="text-purple-400" /> {lang === "EN" ? "🇬🇧 EN" : (lang === "ZH" ? "🇨🇳 ZH" : "🇮🇩 ID")}
            </button>
            <div className="tooltip-content">
              <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
              Language
            </div>
          </div>

          {/* SNAP Coins Display */}
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)",
            borderRadius: "10px", padding: "6px 12px", color: "#fbbf24",
            fontSize: "12px", fontWeight: 800
          }}>
            <Zap size={14} fill="#fbbf24" color="#fbbf24" style={{ filter: "drop-shadow(0 0 4px #fbbf2460)" }} />
            <span>{snapCoins}</span>
          </div>
          
          {/* Utilities */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            
            {/* Settings / Founders */}
            <div className="has-tooltip">
              <Link href="/dashboard/settings" style={{ background: "transparent", color: "var(--text-muted)", cursor: "pointer", padding: "6px", borderRadius: "8px", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }} className="hover:text-white hover:bg-white/5">
                <Users size={20} />
              </Link>
              {/* Tooltip Hint */}
              <div className="tooltip-content">
                <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
                About Team
              </div>
            </div>

            {/* Connected Ecosystem */}
            <div className="has-tooltip">
              <Link href="/dashboard/connected" style={{ background: "transparent", color: "var(--text-muted)", cursor: "pointer", padding: "6px", borderRadius: "8px", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }} className="hover:text-white hover:bg-white/5">
                <Smartphone size={20} />
              </Link>
              <div className="tooltip-content">
                <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
                Connected Identities
              </div>
            </div>

            {/* Focus Timer Popout */}
            <div className="has-tooltip" style={{ display: "flex", alignItems: "center" }}>
              <button
                onClick={toggleFloatingWidget}
                style={{
                  background: showFloatingWidget ? "rgba(255,255,255,0.05)" : "transparent",
                  border: "none",
                  color: showFloatingWidget ? "#a855f7" : "var(--text-muted)",
                  cursor: "pointer",
                  padding: "6px",
                  borderRadius: "8px",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px"
                }}
                className="hover:text-white hover:bg-white/5"
              >
                <Timer size={20} className={focusState === "IN_PROGRESS" ? "animate-pulse text-purple-400" : ""} />
                {focusState !== "IDLE" && (
                  <span style={{ fontSize: "12px", fontWeight: 800, color: focusState === "BREAK_TIME" ? "#3b82f6" : "#a855f7" }}>
                    {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
                  </span>
                )}
              </button>
              <div className="tooltip-content">
                <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
                Focus Timer
              </div>
            </div>

            {/* Spotify Widget */}
            <div style={{ position: "relative" }} ref={spotifyRef}>
              <div className="has-tooltip" style={{ display: "flex", alignItems: "center" }}>
                <button
                  onClick={() => setShowSpotify(!showSpotify)}
                  style={{
                    background: showSpotify ? "rgba(29,185,84,0.15)" : "transparent",
                    border: "none",
                    color: showSpotify ? "#1db954" : "var(--text-muted)",
                    cursor: "pointer",
                    padding: "6px",
                    borderRadius: "8px",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px"
                  }}
                  className="hover:text-green-400 hover:bg-white/5"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ animation: spotifyIsPlaying ? "spin 12s linear infinite" : "none", transition: "transform 0.2s" }}>
                    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.075-.668-.135-.744-.47-.077-.337.135-.668.47-.745 3.856-.88 7.15-.506 9.822 1.13.295.178.387.563.205.86zm1.224-2.724c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.075-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.667-1.112 8.237-.57 11.34 1.338.367.226.488.707.26 1.076zm.105-2.81c-.272.443-.85.588-1.293.316-3.116-1.854-8.27-2.025-11.272-1.113-.5.154-1.03-.13-1.185-.63-.153-.5.132-1.03.63-1.185 3.58-1.087 9.27-.887 12.9 1.272.445.266.593.844.32 1.293z"/>
                  </svg>
                  {spotifyIsPlaying && (
                    <div style={{ display: "flex", gap: "2px", alignItems: "flex-end", height: "10px" }}>
                      <style>{`
                        @keyframes spotify-bounce {
                          from { height: 3px; }
                          to { height: 10px; }
                        }
                      `}</style>
                      <div style={{ width: "2px", height: "10px", background: "#1db954", borderRadius: "1px", animation: "spotify-bounce 0.8s ease-in-out infinite alternate" }} />
                      <div style={{ width: "2px", height: "6px", background: "#1db954", borderRadius: "1px", animation: "spotify-bounce 0.5s ease-in-out infinite alternate-reverse" }} />
                      <div style={{ width: "2px", height: "8px", background: "#1db954", borderRadius: "1px", animation: "spotify-bounce 0.7s ease-in-out infinite alternate" }} />
                    </div>
                  )}
                </button>
                <div className="tooltip-content">
                  <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
                  Spotify Player
                </div>
              </div>

              <div style={{
                position: "absolute", top: "calc(100% + 12px)", right: 0,
                width: "360px", background: "var(--bg-surface)", border: "1px solid var(--border-1)",
                borderRadius: "16px", padding: "16px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                animation: "fadeInUp 0.2s ease-out", zIndex: 1000,
                display: showSpotify ? "flex" : "none", flexDirection: "column", gap: "14px"
              }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-1)", paddingBottom: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="#1db954">
                        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.075-.668-.135-.744-.47-.077-.337.135-.668.47-.745 3.856-.88 7.15-.506 9.822 1.13.295.178.387.563.205.86zm1.224-2.724c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.075-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.667-1.112 8.237-.57 11.34 1.338.367.226.488.707.26 1.076zm.105-2.81c-.272.443-.85.588-1.293.316-3.116-1.854-8.27-2.025-11.272-1.113-.5.154-1.03-.13-1.185-.63-.153-.5.132-1.03.63-1.185 3.58-1.087 9.27-.887 12.9 1.272.445.266.593.844.32 1.293z"/>
                      </svg>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: "#fff" }}>SNAP Spotify Player</span>
                    </div>
                    <span onClick={() => setShowSpotify(false)} style={{ cursor: "pointer", color: "var(--text-faint)" }} className="hover:text-white">
                      <X size={16} />
                    </span>
                  </div>

                  {!spotifyConnected ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "20px 10px", textAlign: "center" }}>
                      <div style={{ width: "64px", height: "64px", borderRadius: "20px", background: "rgba(29, 185, 84, 0.05)", border: "1px solid rgba(29, 185, 84, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#1db954" }}>
                        <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
                          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.075-.668-.135-.744-.47-.077-.337.135-.668.47-.745 3.856-.88 7.15-.506 9.822 1.13.295.178.387.563.205.86zm1.224-2.724c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.075-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.667-1.112 8.237-.57 11.34 1.338.367.226.488.707.26 1.076zm.105-2.81c-.272.443-.85.588-1.293.316-3.116-1.854-8.27-2.025-11.272-1.113-.5.154-1.03-.13-1.185-.63-.153-.5.132-1.03.63-1.185 3.58-1.087 9.27-.887 12.9 1.272.445.266.593.844.32 1.293z"/>
                        </svg>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        <h4 style={{ fontSize: "14px", fontWeight: 800, color: "#fff", margin: 0 }}>Spotify Belum Terhubung</h4>
                        <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0, lineHeight: 1.5 }}>
                          Hubungkan akun Spotify Anda terlebih dahulu untuk memutar musik secara real-time.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setShowSpotify(false);
                          router.push("/dashboard/connected");
                        }}
                        style={{
                          padding: "10px 24px", borderRadius: "12px", background: "#1db954",
                          color: "#000", fontSize: "13px", fontWeight: 800, border: "none", cursor: "pointer",
                          width: "100%", transition: "all 0.2s"
                        }}
                        className="hover:scale-[1.02]"
                      >
                        Hubungkan Sekarang
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Spotify Embed Player */}
                      <div style={{ borderRadius: "12px", overflow: "hidden", background: "#000", height: "180px" }}>
                        {nowPlaying?.isPlaying && nowPlaying?.songUrl ? (
                          <iframe
                            title="Spotify Embed"
                            src={`https://open.spotify.com/embed/track/${nowPlaying.songUrl.split("/track/")[1]?.split("?")[0]}?utm_source=generator&theme=0`}
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            loading="lazy"
                          />
                        ) : (
                          <iframe
                            title="Spotify Embed Default"
                            src={`https://open.spotify.com/embed/playlist/4yxAn6jdzfnabpF3Pk0mnJ?utm_source=generator&theme=0`}
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            loading="lazy"
                          />
                        )}
                      </div>

                      {/* Display Now Playing metadata */}
                      {nowPlaying?.isPlaying && (
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "rgba(255,255,255,0.02)", padding: "10px", borderRadius: "10px", border: "1px solid var(--border-1)" }}>
                          {nowPlaying.albumImageUrl && (
                            <img src={nowPlaying.albumImageUrl} alt="Album Art" style={{ width: "36px", height: "36px", borderRadius: "6px" }} />
                          )}
                          <div style={{ flex: 1, overflow: "hidden" }}>
                            <p style={{ fontSize: "12px", fontWeight: 800, color: "#fff", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nowPlaying.title}</p>
                            <p style={{ fontSize: "10px", color: "var(--text-muted)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nowPlaying.artist}</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
            </div>

            {/* Notifications */}
            <div style={{ position: "relative" }} ref={notifRef}>
              <div className="has-tooltip">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  style={{ background: showNotifications ? "rgba(255,255,255,0.05)" : "transparent", border: "none", color: showNotifications ? "#fff" : "var(--text-muted)", cursor: "pointer", padding: "6px", borderRadius: "8px", transition: "all 0.2s", position: "relative" }} 
                  className="hover:text-white hover:bg-white/5"
                >
                   <Bell size={20} />
                   {unreadCount > 0 && (
                     <div style={{ position: "absolute", top: "6px", right: "6px", width: "8px", height: "8px", borderRadius: "50%", background: "var(--rose-400)", border: "2px solid var(--bg-deep)" }} />
                   )}
                </button>
                {!showNotifications && (
                  <div className="tooltip-content">
                    <Sparkles size={10} style={{ display: "inline", marginRight: "4px", color: "var(--purple-400)", marginBottom: "2px" }} />
                    Notifications
                  </div>
                )}
              </div>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div style={{
                  position: "absolute", top: "calc(100% + 12px)", right: 0,
                  width: "320px", background: "var(--bg-surface)", border: "1px solid var(--border-1)",
                  borderRadius: "16px", padding: "16px", boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                  animation: "fadeInUp 0.2s ease-out", zIndex: 1000,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", paddingBottom: "12px", borderBottom: "1px solid var(--border-1)" }}>
                    <h3 style={{ fontSize: "14px", fontWeight: 800, color: "#fff", margin: 0 }}>{t.smartReminders} {unreadCount > 0 && `(${unreadCount})`}</h3>
                    <span onClick={markAllAsRead} style={{ fontSize: "11px", color: "var(--purple-400)", fontWeight: 700, cursor: "pointer" }}>{t.markAllRead}</span>
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: "20px", textAlign: "center", color: "var(--text-faint)", fontSize: "13px" }}>
                        <Bell size={32} style={{ opacity: 0.2, margin: "0 auto 12px" }} />
                        <p>{t.noNotifications}</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          onClick={() => handleNotifClick(notif)}
                          style={{ display: "flex", gap: "12px", padding: "8px", borderRadius: "12px", cursor: "pointer", transition: "all 0.2s", background: notif.read ? "transparent" : "rgba(124,58,237,0.05)" }} 
                          className="hover:bg-white/5"
                        >
                          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative" }}>
                            {/* Render icon correctly from the object */}
                            {(() => {
                              const NotifIcon = notif.icon;
                              return <NotifIcon size={18} color={notif.color} />;
                            })()}
                            {!notif.read && <div style={{ position: "absolute", top: "-2px", right: "-2px", width: "8px", height: "8px", borderRadius: "50%", background: "var(--rose-400)" }} />}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                              <p style={{ fontSize: "13px", fontWeight: 700, color: notif.read ? "var(--text-muted)" : "#fff", margin: 0 }}>
                                {notif.titleKey ? translateNotif(notif.titleKey, notif.titleParams || {}, lang) : notif.title}
                              </p>
                              <span style={{ fontSize: "10px", color: "var(--text-faint)" }}>{notif.time}</span>
                            </div>
                            <p style={{ fontSize: "11px", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
                              {notif.descKey ? translateNotif(notif.descKey, notif.descParams || {}, lang) : notif.desc}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── COMMAND PALETTE SEARCH OVERLAY ── */}
      {showSearch && (
        <div 
          style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(18px)", display: "flex", justifyContent: "center", padding: "80px 20px" }}
          onClick={() => setShowSearch(false)}
        >
          <div 
            onClick={e => e.stopPropagation()}
            style={{ width: "100%", maxWidth: "600px", display: "flex", flexDirection: "column", animation: "searchFade 0.2s ease-out" }}
          >
            <style>{`
              @keyframes searchFade {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `}</style>
            
            <div style={{ 
              background: "var(--bg-surface)", border: "1px solid var(--border-2)", 
              borderRadius: "24px", overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,0.7)" 
            }}>
              <div style={{ padding: "24px", borderBottom: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: "16px" }}>
                <Search size={24} className="text-purple-400" />
                <input 
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder} 
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: "20px" }} 
                />
                <button onClick={() => setShowSearch(false)} style={{ background: "rgba(255,255,255,0.05)", border: "none", borderRadius: "10px", color: "var(--text-faint)", padding: "6px", cursor: "pointer" }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ maxHeight: "450px", overflowY: "auto", padding: "12px" }}>
                {filteredResults.length > 0 ? (
                  filteredResults.map((item, i) => (
                    <div 
                      key={i} 
                      onClick={() => { router.push(item.href); setShowSearch(false); }}
                      style={{ padding: "14px 18px", borderRadius: "16px", display: "flex", alignItems: "center", gap: "16px", cursor: "pointer", transition: "all 0.2s" }}
                      className="surface-hover"
                    >
                      <div style={{ width: "38px", height: "38px", borderRadius: "12px", background: "rgba(139,92,246,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <item.icon size={20} className="text-purple-400" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>{item.label}</p>
                        <p style={{ fontSize: "11px", color: "var(--text-faint)" }}>{item.category}</p>
                      </div>
                      <ChevronRight size={14} className="text-faint" />
                    </div>
                  ))
                ) : (
                  <div style={{ padding: "40px", textAlign: "center", color: "var(--text-faint)" }}>
                    {lang === "EN" ? "No results for" : (lang === "ZH" ? "没有找到结果" : "Tidak ada hasil untuk")} "{searchQuery}"
                  </div>
                )}
              </div>
              
              <div style={{ padding: "12px 24px", background: "rgba(255,255,255,0.02)", borderTop: "1px solid var(--border-1)", display: "flex", gap: "20px", fontSize: "11px", color: "var(--text-faint)" }}>
                <span>{lang === "EN" ? "ESC to close" : (lang === "ZH" ? "ESC 关闭" : "ESC untuk tutup")}</span>
                <span>{lang === "EN" ? "Enter to select" : (lang === "ZH" ? "回车 选择" : "Enter untuk pilih")}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
