"use client";

import { ChevronLeft, Code, Database, Globe, Cpu, Users, Sparkles, Terminal, Music, BarChart3 } from "lucide-react";
import Link from "next/link";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function SettingsPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  // SILAKAN EDIT NAMA DAN PERAN ANGGOTA TIM ANDA DI SINI
  // LOKASI FOTO: Simpan foto-foto profil di dalam folder "public/team/" di project Anda.
  const FOUNDERS = [
    { name: "Nelvin Claudius", role: "The Main Developer", desc: "The Overall Development and Functionality", color: "var(--purple-400)", image: "/team/foto4.jpg", code: "2 4 1 1 1 0 0 5 8" },
    { name: "Fredy Johnaphan", role: "The Bug Management", desc: "Ahli dalam mengatasi Bug dan Error", color: "#ff5500", image: "/team/foto1.jpg", code: "2 4 1 1 1 0 4 5 9" },
    { name: "Felicia Tania", role: "The Designer Specialist", desc: "Mengelola Desaign Layout Website.", color: "#0ea5e9", image: "/team/foto2.jpg", code: "2 4 1 1 1 0 1 3 5" },
    { name: "Alvred Andrew Anggrawhi", role: "The Inspiration & Editor", desc: "Membantu mengumpulkan ide yang diperlukan dan mengedit vide.", color: "#eab308", image: "/team/foto3.jpg", code: "2 4 1 1 1 0 5 2 4" }
  ];

  const TECH_STACK = [
    { 
      icon: Globe, 
      title: "Next.js 16 & React 19", 
      desc: lang === "ID" ? "Framework modern (App Router) untuk membangun antarmuka web yang sangat cepat, interaktif, dan SEO-friendly." : "Modern App Router framework for building ultra-fast, interactive, and SEO-friendly web interfaces.", 
      color: "#ffffff" 
    },
    { 
      icon: Database, 
      title: "Supabase & Postgres", 
      desc: lang === "ID" ? "Platform database berbasis PostgreSQL yang handal untuk penyimpanan data dan autentikasi yang aman." : "Reliable PostgreSQL-based database platform for secure data storage and authentication.", 
      color: "#3ECF8E" 
    },
    { 
      icon: Cpu, 
      title: "Vercel AI SDK", 
      desc: lang === "ID" ? "Integrasi AI canggih (Gemini, dll) untuk fitur auto-generate roadmap, saran pembelajaran, dan asisten virtual." : "Advanced AI integration for auto-generated roadmaps, learning suggestions, and virtual assistance.", 
      color: "#000000",
      glow: "#a855f7" 
    },
    { 
      icon: Code, 
      title: "Prisma ORM", 
      desc: lang === "ID" ? "Object-Relational Mapper yang memberikan pengalaman interaksi database yang cepat dan terstruktur (Type-Safe)." : "Type-Safe Object-Relational Mapper that provides a fast and structured database interaction experience.", 
      color: "#5A67D8" 
    },
    { 
      icon: Terminal, 
      title: "Zustand", 
      desc: lang === "ID" ? "Manajemen state yang ringan, cepat, dan terpusat untuk menjaga performa aplikasi tetap optimal." : "Lightweight, fast, and centralized state management to keep application performance optimal.", 
      color: "#F7DF1E" 
    },
    { 
      icon: Sparkles, 
      title: "Tailwind CSS v4 & Radix", 
      desc: lang === "ID" ? "Utility-first CSS dan komponen headless untuk membangun desain UI yang konsisten, modern, dan sangat responsif." : "Utility-first CSS and headless components for building consistent, modern, and highly responsive UI designs.", 
      color: "#38B2AC" 
    },
    {
      icon: Music,
      title: "Spotify API",
      desc: lang === "ID" ? "Integrasi API Spotify untuk sinkronisasi lagu secara real-time dan widget pemutar musik di latar belakang." : "Spotify API integration for real-time track synchronization and background music playback widget.",
      color: "#1DB954"
    },
    {
      icon: BarChart3,
      title: "Recharts",
      desc: lang === "ID" ? "Pustaka visualisasi grafik yang interaktif untuk menganalisis pengeluaran, anggaran bulanan, dan statistik keuangan." : "Interactive charting library for analyzing expenses, monthly budgets, and financial statistics.",
      color: "#3B82F6"
    }
  ];

  return (
    <main style={{ flex: 1, padding: "clamp(16px, 4vw, 40px)", background: "var(--bg-deep)", minHeight: "100vh", overflowY: "auto", position: "relative" }}>
      {/* Background Ambience */}
      <div style={{ position: "absolute", top: "-10%", left: "-5%", width: "500px", height: "500px", background: "var(--purple-400)", filter: "blur(200px)", opacity: 0.08, zIndex: 0, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-10%", right: "-5%", width: "500px", height: "500px", background: "var(--emerald-400)", filter: "blur(200px)", opacity: 0.05, zIndex: 0, pointerEvents: "none" }} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        
        {/* Header */}
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "14px", textDecoration: "none", marginBottom: "32px", transition: "color 0.2s" }} className="hover:!text-white">
          <ChevronLeft size={16} /> {t.backToDashboard}
        </Link>
        
        {/* Enhanced Banner Header */}
        <div className="animate-pop-out" style={{ 
          marginBottom: "clamp(40px, 8vw, 80px)", 
          padding: "clamp(30px, 6vw, 60px) clamp(20px, 4vw, 40px)", 
          background: "linear-gradient(135deg, rgba(30, 27, 75, 0.4) 0%, rgba(49, 46, 129, 0.2) 100%)", 
          borderRadius: "32px", 
          border: "1px solid rgba(255,255,255,0.05)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
          position: "relative",
          overflow: "hidden",
          textAlign: "center"
        }}>
          {/* Subtle Glow inside the banner */}
          <div style={{ position: "absolute", top: "-50%", left: "50%", transform: "translateX(-50%)", width: "300px", height: "300px", background: "var(--grad-purple)", filter: "blur(100px)", opacity: 0.15, pointerEvents: "none" }} />
          
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "99px", marginBottom: "24px" }}>
            <Sparkles size={14} className="text-purple-400" />
            <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.2em", textTransform: "uppercase" }}>{t.meetTheTeam}</span>
          </div>

          <h1 className="font-display" style={{ 
            fontSize: "clamp(40px, 6vw, 72px)", 
            fontWeight: 900, 
            color: "#fff", 
            letterSpacing: "-0.02em", 
            lineHeight: 1.1, 
            marginBottom: "20px",
            textShadow: "0 10px 30px rgba(0,0,0,0.5)"
          }}>
            {t.executiveBoard}
          </h1>
          
          <p style={{ 
            color: "var(--text-muted)", 
            fontSize: "18px", 
            maxWidth: "700px", 
            margin: "0 auto", 
            lineHeight: 1.6,
            fontWeight: 500
          }}>
            {t.executiveBoardDesc}
          </p>
        </div>

        {/* Founders Section - Gaming Card Style */}
        <section style={{ marginBottom: "80px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginBottom: "40px", display: "flex", alignItems: "center", gap: "12px" }}>
            <Users size={24} className="text-purple-400" /> {t.executiveBoardSection}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 stagger">
            {FOUNDERS.map((founder, i) => (
              <div 
                key={i} 
                style={{ 
                  background: "rgba(15, 23, 42, 0.5)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "2rem",
                  padding: "2rem",
                  display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                  transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
                  position: "relative",
                  zIndex: 10
                }} 
                className={`founder-card-${i} hover:-translate-y-2 group animate-pop-out`}
              >
                <style>{`
                  .founder-card-${i}:hover {
                    box-shadow: 0 0 40px ${founder.color}30, inset 0 0 20px ${founder.color}10;
                    border-color: ${founder.color}80 !important;
                    background: linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.5) 100%) !important;
                  }
                  .avatar-frame-${i} {
                    box-shadow: 0 5px 15px rgba(0,0,0,0.5);
                    border: 2px solid rgba(255,255,255,0.1);
                  }
                  .founder-card-${i}:hover .avatar-frame-${i} {
                    box-shadow: 0 0 40px ${founder.color}, inset 0 0 20px ${founder.color}80;
                    border-color: ${founder.color};
                    transform: scale(1.1) rotate(4deg);
                    border-radius: 1.5rem;
                  }
                  @keyframes shimmer-${i} {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                  }
                  @keyframes pulseGlow-${i} {
                    0%, 100% { opacity: 0.3; }
                    50% { opacity: 0.6; }
                  }
                  .shimmer-effect-${i} {
                    position: absolute; inset: 0;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
                    transform: translateX(-100%);
                  }
                  .founder-card-${i}:hover .shimmer-effect-${i} {
                    animation: shimmer-${i} 2s infinite;
                  }
                  .sweep-light-${i} {
                    position: absolute; inset: 0;
                    background: linear-gradient(0deg, transparent, rgba(255,255,255,0.3), transparent);
                    transform: translateY(100%);
                    transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
                  }
                  .founder-card-${i}:hover .sweep-light-${i} {
                    transform: translateY(-200%);
                  }
                  .pulse-glow-${i} {
                    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
                    width: 120px; height: 120px; background: ${founder.color}; filter: blur(30px);
                    opacity: 0; transition: opacity 0.4s;
                  }
                  .founder-card-${i}:hover .pulse-glow-${i} {
                    animation: pulseGlow-${i} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                  }
                `}</style>

                {/* Top Secret Number Code with Shimmer */}
                <div style={{ position: "relative", background: "rgba(255,255,255,0.05)", padding: "6px 12px", borderRadius: "8px", marginBottom: "32px", overflow: "hidden" }}>
                  <div className={`shimmer-effect-${i}`} />
                  <span style={{ position: "relative", zIndex: 1, fontSize: "11px", fontWeight: 900, letterSpacing: "0.2em", color: "rgba(255,255,255,0.4)", transition: "color 0.3s", whiteSpace: "nowrap" }} className="group-hover:text-white">{founder.code}</span>
                </div>

                {/* Profile Avatar with Viewfinder */}
                <div style={{ position: "relative", marginBottom: "28px" }}>
                  {/* Pulsing Glowing Backing */}
                  <div className={`pulse-glow-${i}`} />
                  
                  {/* Viewfinder brackets (Top-Left) */}
                  <div style={{ position: "absolute", top: "-8px", left: "-8px", width: "16px", height: "16px", borderTop: "2px solid rgba(255,255,255,0.3)", borderLeft: "2px solid rgba(255,255,255,0.3)", transition: "border-color 0.4s ease-out", zIndex: 2 }} className="group-hover:border-white" />
                  {/* Viewfinder brackets (Bottom-Right) */}
                  <div style={{ position: "absolute", bottom: "-8px", right: "-8px", width: "16px", height: "16px", borderBottom: "2px solid rgba(255,255,255,0.3)", borderRight: "2px solid rgba(255,255,255,0.3)", transition: "border-color 0.4s ease-out", zIndex: 2 }} className="group-hover:border-white" />

                  {/* Avatar Frame */}
                  <div style={{ 
                    width: "100px", height: "100px", 
                    borderRadius: "20px", background: `rgba(255,255,255,0.02)`, 
                    display: "flex", alignItems: "center", justifyContent: "center", 
                    overflow: "hidden", position: "relative", zIndex: 1,
                    transition: "all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
                  }} className={`avatar-frame-${i}`}>
                    {founder.image ? (
                      <img src={founder.image} alt={founder.name} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "all 0.4s" }} className="group-hover:brightness-110" />
                    ) : (
                      <span style={{ fontSize: "28px", fontWeight: 900, color: "#fff" }}>{founder.name.charAt(0)}</span>
                    )}
                    {/* Sweep Light across image */}
                    <div className={`sweep-light-${i}`} />
                  </div>
                </div>
                
                {/* Typography details */}
                <h3 style={{ fontSize: "19px", fontWeight: 900, color: "#fff", fontStyle: "italic", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.02em" }}>{founder.name}</h3>
                <p style={{ fontSize: "11px", color: founder.color, fontWeight: 900, fontStyle: "italic", marginBottom: "16px", textTransform: "uppercase", letterSpacing: "0.15em" }}>{founder.role}</p>
                
                <div style={{ width: "80%", height: "1px", background: `linear-gradient(90deg, transparent, ${founder.color}50, transparent)`, marginBottom: "20px" }} />
                
                <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.6, padding: "0 10px" }}>{founder.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tech Stack Section */}
        <section>
          <style>{`
            @keyframes techFloat {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-4px); }
            }
            .tech-card {
              transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .tech-card:hover {
              transform: translateY(-8px) scale(1.02);
              background: rgba(255, 255, 255, 0.05) !important;
            }
            .tech-icon-container {
              transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .tech-card:hover .tech-icon-container {
              transform: scale(1.1) rotate(5deg);
            }
          `}</style>
          <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#fff", marginBottom: "32px", display: "flex", alignItems: "center", gap: "12px" }}>
            <Code size={24} className="text-emerald-400" /> {t.technologyStack}
          </h2>
          <div style={{ 
            background: "linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.2) 100%)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "32px", 
            padding: "clamp(20px, 4vw, 40px)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
          }}>
            <p style={{ fontSize: "16px", color: "var(--text-muted)", marginBottom: "40px", lineHeight: 1.6, maxWidth: "800px" }}>
              {lang === "ID" ? "Dibangun menggunakan arsitektur modern dan teknologi mutakhir untuk memastikan performa yang cepat, aman, dan dapat diskalakan." : "Built using modern architecture and cutting-edge technology to ensure fast, secure, and scalable performance."}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
              {TECH_STACK.map((tech, i) => (
                <div 
                  key={i} 
                  className="tech-card animate-pop-out" 
                  style={{ 
                    animationDelay: `${i * 0.1}s`,
                    display: "flex", gap: "20px", padding: "24px", 
                    background: "rgba(0,0,0,0.2)", borderRadius: "24px", 
                    border: "1px solid rgba(255,255,255,0.04)",
                    boxShadow: "inset 0 1px 1px rgba(255,255,255,0.02)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `${tech.color}40`;
                    e.currentTarget.style.boxShadow = `0 10px 30px ${tech.color}20, inset 0 1px 1px rgba(255,255,255,0.05)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)";
                    e.currentTarget.style.boxShadow = "inset 0 1px 1px rgba(255,255,255,0.02)";
                  }}
                >
                  <div 
                    className="tech-icon-container"
                    style={{ 
                      width: "60px", height: "60px", borderRadius: "18px", 
                      background: `linear-gradient(135deg, ${tech.color}15, rgba(255,255,255,0.02))`, 
                      border: `1px solid ${tech.color}30`,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      boxShadow: `0 0 20px ${tech.glow || tech.color}20`
                    }}
                  >
                    <tech.icon size={28} color={tech.color} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <h4 style={{ fontSize: "17px", fontWeight: 800, color: "#fff", marginBottom: "8px", letterSpacing: "-0.01em" }}>{tech.title}</h4>
                    <p style={{ fontSize: "13px", color: "var(--text-faint)", lineHeight: 1.5 }}>{tech.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}
