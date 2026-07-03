"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Wallet, Map, Lightbulb,
  FileQuestion, Search, FileText, MessageSquare, CreditCard,
  FolderOpen, PenTool, Languages, Receipt, BarChart3, Target,
  Camera, Bell, TrendingDown, FileBarChart, History,
  ChevronLeft, ChevronRight, Zap, GraduationCap, PiggyBank, LogOut, Clock, Timer
} from "lucide-react";
import { useState, useEffect, useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { useLangStore } from "@/store/lang-store";
import { useAuthStore } from "@/store/auth-store";

import { translations } from "@/lib/translations";

const NAV_DATA = (lang) => {
  const t = translations[lang] || translations.EN;
  return [
    {
      id: "main", label: t.main, Icon: LayoutDashboard,
      items: [{ href: "/dashboard", Icon: LayoutDashboard, label: "Dashboard" }],
    },
    {
      id: "learning", label: t.learning, Icon: GraduationCap,
      accent: "#60a5fa",
      items: [
        { href: "/learning",              Icon: BookOpen,      label: t.overview    },
        { href: "/learning/roadmap",      Icon: Map,           label: t.aiRoadmap                                },
        { href: "/learning/explainer",    Icon: Lightbulb,     label: t.explainer   },
        { href: "/learning/quiz",         Icon: FileQuestion,  label: t.smartQuiz },
        { href: "/learning/schedule",     Icon: Clock,         label: t.dailySchedule },
        { href: "/learning/resources",    Icon: Search,        label: t.resources },
        { href: "/learning/summarizer",   Icon: FileText,      label: t.summarizer },
        { href: "/learning/study-buddy",  Icon: MessageSquare, label: t.studyBuddy                              },
        { href: "/learning/flashcards",   Icon: CreditCard,    label: t.flashcards                               },
        { href: "/learning/planner",      Icon: FolderOpen,    label: t.planner    },
        { href: "/learning/optimizer",    Icon: PenTool,       label: t.optimizer  },
        { href: "/learning/audio-notes",  Icon: Languages,     label: t.aiTranslator },
        { href: "/focus",                 Icon: Timer,         label: lang === "ZH" ? "专注计时器" : lang === "ID" ? "Focus Timer" : "Focus Timer" },
      ],
    },
    {
      id: "economy", label: t.economy, Icon: PiggyBank,
      accent: "#34d399",
      items: [
        { href: "/economy",               Icon: Wallet,        label: t.overview       },
        { href: "/economy/wallet",        Icon: Receipt,       label: t.wallet            },
        { href: "/economy/analytics",     Icon: BarChart3,     label: t.analytics       },
        { href: "/economy/goals",         Icon: Target,        label: t.goals    },
        { href: "/economy/scanner",       Icon: Camera,        label: t.scanner         },
        { href: "/economy/subscriptions", Icon: Bell,          label: t.subscriptions  },
        { href: "/economy/daily-limit",   Icon: TrendingDown,  label: t.dailyLimit },
        { href: "/economy/history",       Icon: History,       label: t.history          },
      ],
    },
  ];
};

export default function Sidebar() {
  const pathname = usePathname();
  const { isSidebarOpen, closeSidebar } = useAppStore();
  const { lang } = useLangStore();
  const { user, frameColor } = useAuthStore();
  const NAV = NAV_DATA(lang);
  const t = translations[lang] || translations.EN;
  
  // ── RESIZABLE SIDEBAR LOGIC ──
  const [width, setWidth] = useState(280);
  const isResizing = useRef(false);

  const startResizing = useCallback((e) => {
    isResizing.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", stopResizing);
    document.body.style.cursor = "col-resize";
  }, []);

  const stopResizing = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", stopResizing);
    document.body.style.cursor = "default";
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isResizing.current) return;
    let newWidth = e.clientX;
    if (newWidth < 80) newWidth = 80;
    if (newWidth > 450) newWidth = 450;
    setWidth(newWidth);
  }, []);

  const isCollapsed = width < 160;

  const toggleCollapse = () => {
    if (width > 80) {
      setWidth(80);
    } else {
      setWidth(280);
    }
  };

  useEffect(() => {
    closeSidebar();
  }, [pathname, closeSidebar]);

  return (
    <>
      <div
        onClick={closeSidebar}
        style={{
          position: "fixed", inset: 0, zIndex: 40,
          background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
          opacity: isSidebarOpen ? 1 : 0, pointerEvents: isSidebarOpen ? "auto" : "none",
          transition: "opacity 0.28s ease",
        }}
        className="md:hidden"
      />

      <aside
        style={{
          width: `${width}px`,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          height: "100dvh",
          zIndex: 50,
          background: "linear-gradient(180deg, var(--bg-surface) 0%, var(--bg-deep) 100%)",
          borderRight: "1px solid var(--border-1)",
          transition: isResizing.current ? "none" : "width 0.1s ease",
        }}
        className={cn(
          "fixed top-0 left-0 md:sticky md:top-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Resize Handle */}
        <div 
          onMouseDown={startResizing}
          style={{
            position: "absolute", right: "-3px", top: 0, bottom: 0, width: "6px",
            cursor: "col-resize", zIndex: 100
          }}
        />

        {/* Collapse Toggle Button */}
        <button
          onClick={toggleCollapse}
          style={{
            position: "absolute",
            right: "-12px",
            top: "23px",
            width: "24px",
            height: "24px",
            borderRadius: "50%",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-1)",
            color: "var(--text-muted)",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            zIndex: 110,
            transition: "all 0.2s",
          }}
          className="hidden md:flex hover:text-white hover:bg-white/5"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* ── Logo ── */}
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: isCollapsed ? "center" : "flex-start",
          padding: "0 20px", height: "70px", borderBottom: "1px solid var(--border-1)", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "10px",
              background: "var(--grad-purple)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 20px rgba(124,58,237,0.4)",
            }}>
              <Zap size={16} color="#fff" strokeWidth={3} />
            </div>
            {!isCollapsed && (
              <span className="gradient-text-snap font-display" style={{ fontSize: "18px", fontWeight: 900 }}>SNAP</span>
            )}
          </div>
        </div>

        {/* ── Navigation ── */}
        <nav className="no-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: "4px" }}>
          {NAV.map((section) => (
            <div key={section.id} style={{ marginBottom: "16px" }}>
              {!isCollapsed && (
                <p style={{ fontSize: "10px", fontWeight: 800, color: "var(--text-faint)", padding: "0 12px 8px", textTransform: "uppercase", letterSpacing: "0.1em" }}>{section.label}</p>
              )}
              {section.items.map((item) => {
                const isOverview = item.href === "/economy" || item.href === "/learning";
                const active = isOverview ? pathname === item.href : (pathname === item.href || pathname.startsWith(item.href + "/"));
                return (
                  <Link key={item.href} href={item.href} style={{
                    display: "flex", alignItems: "center", gap: "12px", padding: "12px", borderRadius: "12px",
                    textDecoration: "none", color: active ? "#fff" : "var(--text-muted)",
                    background: active ? "rgba(124,58,237,0.1)" : "transparent",
                    justifyContent: isCollapsed ? "center" : "flex-start",
                    transition: "all 0.2s"
                  }} className={cn("nav-item", active && "active")}>
                    <item.Icon size={18} />
                    {!isCollapsed && <span style={{ fontSize: "14px", fontWeight: 600 }}>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* ── Footer ── */}
        <div style={{ padding: "12px", borderTop: "1px solid var(--border-1)" }}>
          <Link href={user ? "/dashboard/profile" : "/login"} style={{
            display: "flex", alignItems: "center", gap: "12px", padding: "10px", borderRadius: "14px",
            background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", textDecoration: "none",
            justifyContent: isCollapsed ? "center" : "flex-start",
            transition: "all 0.2s"
          }} className="hover:bg-white/5">
             <div style={{
                width: "32px", height: "32px", borderRadius: "10px",
                background: "var(--grad-purple)",
                flexShrink: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
                border: user ? `2px solid ${frameColor}` : "none",
                boxShadow: user ? `0 0 15px ${frameColor}, inset 0 0 10px ${frameColor}` : "none",
                transition: "all 0.3s ease"
             }}>
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "#fff" }}>{user ? (user.name?.[0] || "U") : "?"}</span>
                )}
             </div>
             {!isCollapsed && (
               <div style={{ minWidth: 0 }}>
                 <p style={{ fontSize: "13px", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                   {user ? (user.name || "User") : t.signInLogin}
                 </p>
                 <p style={{ fontSize: "10px", color: "var(--text-faint)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                   {user ? (user.email || t.viewProfile) : t.clickToLogin}
                 </p>
               </div>
             )}
          </Link>
        </div>
      </aside>
    </>
  );
}
