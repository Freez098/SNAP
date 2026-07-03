"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Zap, Sparkles, ArrowRight, Brain, Wallet, BookOpen,
  BarChart3, Calendar, Layers, MessageSquare, ChevronRight,
  Star, Shield, Cpu, Globe
} from "lucide-react";

function Orb({ style }) {
  return <div style={{ position: "absolute", borderRadius: "50%", filter: "blur(80px)", pointerEvents: "none", ...style }} />;
}

const FEATURES = [
  {
    icon: <Brain size={22} />,
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.12)",
    border: "rgba(139,92,246,0.25)",
    title: "AI Study Buddy",
    desc: "Chat dengan AI untuk belajar topik apapun, minta penjelasan, atau diskusi seperti dengan tutor pribadi.",
    tag: "Learning"
  },
  {
    icon: <Wallet size={22} />,
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    border: "rgba(59,130,246,0.25)",
    title: "Smart Wallet",
    desc: "Catat pengeluaran, atur budget bulanan, dan pantau kesehatan keuangan kamu secara real-time.",
    tag: "Finance"
  },
  {
    icon: <Layers size={22} />,
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    border: "rgba(16,185,129,0.25)",
    title: "Flashcard & Roadmap",
    desc: "Buat flashcard pintar dan learning roadmap yang dipersonalisasi oleh AI untuk karir impian kamu.",
    tag: "Study"
  },
  {
    icon: <Calendar size={22} />,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    border: "rgba(245,158,11,0.25)",
    title: "Planner Harian",
    desc: "Rencanakan harimu dengan task manager cerdas yang terintegrasi dengan jadwal belajar.",
    tag: "Productivity"
  },
  {
    icon: <BarChart3 size={22} />,
    color: "#ec4899",
    bg: "rgba(236,72,153,0.12)",
    border: "rgba(236,72,153,0.25)",
    title: "Analytics Dashboard",
    desc: "Lihat insight produktivitas dan keuangan kamu dalam satu dashboard yang lengkap dan intuitif.",
    tag: "Analytics"
  },
  {
    icon: <MessageSquare size={22} />,
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.12)",
    border: "rgba(6,182,212,0.25)",
    title: "AI Chat Multi-Model",
    desc: "Akses berbagai model AI (Gemini, Claude, DeepSeek) dalam satu interface percakapan.",
    tag: "AI"
  },
];

const STATS = [
  { value: "6+", label: "Fitur Utama" },
  { value: "AI", label: "Powered by" },
  { value: "100%", label: "Gratis" },
  { value: "24/7", label: "Always On" },
];

const TESTIMONIALS = [
  { name: "Rina S.", role: "Mahasiswa Teknik", text: "SNAP benar-benar mengubah cara saya belajar dan mengatur keuangan. AI Study Buddy-nya luar biasa!", stars: 5 },
  { name: "Dimas P.", role: "Mahasiswa Ekonomi", text: "Smart Wallet-nya bikin saya sadar pengeluaran. Dashboard analytics-nya super membantu!", stars: 5 },
  { name: "Sari A.", role: "Fresh Graduate", text: "Learning roadmap dari AI membantu saya mempersiapkan karir dengan terstruktur.", stars: 5 },
];

export default function LandingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goToLogin = () => router.push("/login");
  const goToRegister = () => router.push("/login?mode=register");

  if (!mounted) return <div style={{ height: "100dvh", background: "#0a0a1a" }} />;

  return (
    <div style={{
      minHeight: "100dvh", width: "100%",
      background: "var(--bg-deep)",
      overflowX: "hidden",
      fontFamily: "var(--font-sans, Inter, sans-serif)",
    }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "0 24px",
        height: "64px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(10,10,26,0.85)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition: "all 0.3s ease",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "linear-gradient(135deg,#7c3aed,#3b82f6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 20px rgba(124,58,237,0.4)",
          }}>
            <Zap size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{
            fontSize: "18px", fontWeight: 800,
            background: "linear-gradient(135deg,#f0f2ff,#a78bfa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>SNAP</span>
        </div>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button onClick={goToLogin} style={navBtnStyle("ghost")}>
            Masuk
          </button>
          <button onClick={goToRegister} id="landing-cta-nav" style={navBtnStyle("primary")}>
            Mulai Gratis <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section style={{
        minHeight: "100dvh",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        position: "relative", padding: "80px 24px 60px",
        textAlign: "center", overflow: "hidden",
      }}>
        {/* Background orbs */}
        <Orb style={{ width: 700, height: 700, top: "-200px", left: "-200px", background: "rgba(124,58,237,0.12)" }} />
        <Orb style={{ width: 500, height: 500, bottom: "-100px", right: "-150px", background: "rgba(37,99,235,0.1)" }} />
        <Orb style={{ width: 400, height: 400, top: "30%", left: "40%", background: "rgba(5,150,105,0.07)" }} />

        {/* Animated grid */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.025,
          backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px", pointerEvents: "none",
        }} />

        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          padding: "6px 16px", borderRadius: "99px",
          background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)",
          marginBottom: "28px",
          animation: "fadeInUp 0.5s ease forwards",
        }}>
          <Sparkles size={13} color="#a78bfa" />
          <span style={{ fontSize: "12.5px", color: "#a78bfa", fontWeight: 600 }}>
            AI-Powered Productivity Platform
          </span>
        </div>

        {/* Heading */}
        <h1 style={{
          fontSize: "clamp(36px, 6vw, 72px)",
          fontWeight: 900, lineHeight: 1.08,
          background: "linear-gradient(135deg, #f0f2ff 0%, #a78bfa 45%, #60a5fa 80%, #34d399 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          marginBottom: "24px", maxWidth: "800px",
          animation: "fadeInUp 0.6s 0.1s ease both",
        }}>
          Belajar Lebih Cerdas,<br />Kelola Keuangan Lebih Baik
        </h1>

        {/* Subheading */}
        <p style={{
          fontSize: "clamp(15px, 2vw, 19px)",
          color: "var(--text-muted)",
          maxWidth: "580px", lineHeight: 1.7,
          marginBottom: "40px",
          animation: "fadeInUp 0.6s 0.2s ease both",
        }}>
          SNAP menggabungkan kekuatan AI, manajemen keuangan, dan tools produktivitas
          dalam satu platform yang dirancang khusus untuk mahasiswa & profesional muda.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center",
          animation: "fadeInUp 0.6s 0.3s ease both",
        }}>
          <button onClick={goToRegister} id="landing-cta-hero" style={{
            padding: "14px 28px", borderRadius: "14px", border: "none",
            background: "linear-gradient(135deg,#7c3aed,#3b82f6)",
            color: "#fff", fontSize: "15px", fontWeight: 700,
            cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: "8px",
            boxShadow: "0 0 40px rgba(124,58,237,0.4), 0 4px 20px rgba(0,0,0,0.3)",
            transition: "all 0.2s ease",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 60px rgba(124,58,237,0.5), 0 8px 30px rgba(0,0,0,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 0 40px rgba(124,58,237,0.4), 0 4px 20px rgba(0,0,0,0.3)"; }}
          >
            <Sparkles size={16} /> Mulai Gratis Sekarang <ArrowRight size={16} />
          </button>
          <button onClick={goToLogin} id="landing-login-hero" style={{
            padding: "14px 28px", borderRadius: "14px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#e2e8f0", fontSize: "15px", fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: "8px",
            transition: "all 0.2s ease",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.transform = ""; }}
          >
            Sudah punya akun? Masuk →
          </button>
        </div>

        {/* Stats row */}
        <div style={{
          display: "flex", gap: "40px", marginTop: "64px",
          flexWrap: "wrap", justifyContent: "center",
          animation: "fadeInUp 0.6s 0.4s ease both",
        }}>
          {STATS.map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "28px", fontWeight: 900, color: "#fff" }}>{s.value}</div>
              <div style={{ fontSize: "12px", color: "var(--text-faint)", marginTop: "2px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Section ── */}
      <section style={{ padding: "80px 24px", maxWidth: "1100px", margin: "0 auto" }}>
        {/* Section header */}
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <div style={sectionBadgeStyle}>
            <Layers size={13} /> Fitur Lengkap
          </div>
          <h2 style={sectionTitleStyle}>
            Semua yang Kamu Butuhkan,<br />dalam Satu Platform
          </h2>
          <p style={sectionSubStyle}>
            Dari belajar, mengelola uang, hingga merencanakan karir — SNAP punya semuanya.
          </p>
        </div>

        {/* Feature cards grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: "20px",
        }}>
          {FEATURES.map((f, i) => (
            <FeatureCard key={i} {...f} onCTA={goToRegister} />
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: "80px 24px", position: "relative", overflow: "hidden" }}>
        <Orb style={{ width: 500, height: 500, top: "50%", left: "-150px", transform: "translateY(-50%)", background: "rgba(124,58,237,0.08)" }} />
        <Orb style={{ width: 400, height: 400, top: "50%", right: "-100px", transform: "translateY(-50%)", background: "rgba(37,99,235,0.07)" }} />

        <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div style={sectionBadgeStyle}>
            <Sparkles size={13} /> Cara Kerja
          </div>
          <h2 style={sectionTitleStyle}>Mulai dalam 3 Langkah Mudah</h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "24px", marginTop: "48px" }}>
            {[
              { step: "01", icon: <Shield size={24} />, title: "Daftar Gratis", desc: "Buat akun dalam 30 detik. Tidak perlu kartu kredit.", color: "#8b5cf6" },
              { step: "02", icon: <Cpu size={24} />, title: "Atur Profil Kamu", desc: "Ceritakan tujuan belajar dan keuanganmu ke AI.", color: "#3b82f6" },
              { step: "03", icon: <Globe size={24} />, title: "Mulai Produktif!", desc: "Akses semua fitur dan raih potensi terbaikmu.", color: "#10b981" },
            ].map((s) => (
              <div key={s.step} style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "20px", padding: "32px 24px",
                textAlign: "center", position: "relative",
                transition: "transform 0.2s ease",
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
                onMouseLeave={e => e.currentTarget.style.transform = ""}
              >
                <div style={{
                  position: "absolute", top: "16px", right: "20px",
                  fontSize: "40px", fontWeight: 900, color: "rgba(255,255,255,0.04)",
                }}>{s.step}</div>
                <div style={{
                  width: "54px", height: "54px", borderRadius: "16px",
                  background: `${s.color}18`, border: `1px solid ${s.color}40`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: s.color, margin: "0 auto 20px",
                }}>
                  {s.icon}
                </div>
                <h3 style={{ fontSize: "17px", fontWeight: 700, color: "#f0f2ff", marginBottom: "10px" }}>{s.title}</h3>
                <p style={{ fontSize: "13.5px", color: "var(--text-muted)", lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center" }}>
          <div style={sectionBadgeStyle}>
            <Star size={13} /> Testimoni
          </div>
          <h2 style={sectionTitleStyle}>Dipercaya Para Pelajar</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px", marginTop: "48px" }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "20px", padding: "28px",
                textAlign: "left",
              }}>
                <div style={{ display: "flex", gap: "2px", marginBottom: "16px" }}>
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star key={j} size={14} color="#f59e0b" fill="#f59e0b" />
                  ))}
                </div>
                <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: "20px" }}>
                  &ldquo;{t.text}&rdquo;
                </p>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#e2e8f0" }}>{t.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--text-faint)", marginTop: "2px" }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{
        padding: "80px 24px 100px",
        textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <Orb style={{ width: 600, height: 600, top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "rgba(124,58,237,0.1)" }} />
        <div style={{ position: "relative", maxWidth: "600px", margin: "0 auto" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "72px", height: "72px", borderRadius: "22px",
            background: "linear-gradient(135deg,#7c3aed,#3b82f6)",
            boxShadow: "0 0 60px rgba(124,58,237,0.4)",
            marginBottom: "28px",
          }}>
            <Zap size={32} color="#fff" strokeWidth={2.5} />
          </div>
          <h2 style={{
            fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900,
            background: "linear-gradient(135deg,#f0f2ff 0%,#a78bfa 50%,#60a5fa 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            marginBottom: "16px",
          }}>
            Siap Meningkatkan Produktivitasmu?
          </h2>
          <p style={{ fontSize: "16px", color: "var(--text-muted)", marginBottom: "36px", lineHeight: 1.6 }}>
            Bergabung dan rasakan perbedaannya. 100% gratis, tanpa biaya tersembunyi.
          </p>
          <button onClick={goToRegister} id="landing-cta-bottom" style={{
            padding: "16px 36px", borderRadius: "14px", border: "none",
            background: "linear-gradient(135deg,#7c3aed,#3b82f6)",
            color: "#fff", fontSize: "16px", fontWeight: 700,
            cursor: "pointer", fontFamily: "inherit",
            display: "inline-flex", alignItems: "center", gap: "10px",
            boxShadow: "0 0 50px rgba(124,58,237,0.4)",
            transition: "all 0.2s ease",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px) scale(1.02)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; }}
          >
            <Sparkles size={18} /> Daftar Gratis Sekarang <ArrowRight size={18} />
          </button>
          <div style={{ marginTop: "20px", fontSize: "13px", color: "var(--text-faint)" }}>
            Sudah punya akun?{" "}
            <button onClick={goToLogin} style={{
              background: "none", border: "none", color: "#a78bfa",
              fontWeight: 600, cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
            }}>
              Masuk di sini →
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "24px",
        display: "flex", justifyContent: "center", alignItems: "center", gap: "8px",
      }}>
        <Zap size={12} color="#a78bfa" />
        <span style={{ fontSize: "12px", color: "var(--text-faint)" }}>
          SNAP — Smart Navigation & Productivity · AI-Powered · {new Date().getFullYear()}
        </span>
      </footer>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

/* ── Feature Card Component ── */
function FeatureCard({ icon, color, bg, border, title, desc, tag, onCTA }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
        border: `1px solid ${hovered ? border : "rgba(255,255,255,0.07)"}`,
        borderRadius: "20px", padding: "28px",
        cursor: "default",
        transition: "all 0.25s ease",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered ? `0 12px 40px rgba(0,0,0,0.3), 0 0 30px ${bg}` : "none",
        display: "flex", flexDirection: "column", gap: "16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          width: "48px", height: "48px", borderRadius: "14px",
          background: bg, border: `1px solid ${border}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: color,
        }}>
          {icon}
        </div>
        <span style={{
          padding: "4px 10px", borderRadius: "99px",
          background: bg, border: `1px solid ${border}`,
          fontSize: "11px", color: color, fontWeight: 600,
        }}>
          {tag}
        </span>
      </div>
      <div>
        <h3 style={{ fontSize: "17px", fontWeight: 700, color: "#f0f2ff", marginBottom: "8px" }}>{title}</h3>
        <p style={{ fontSize: "13.5px", color: "var(--text-muted)", lineHeight: 1.65 }}>{desc}</p>
      </div>
      <button onClick={onCTA} style={{
        background: "none", border: "none",
        color: color, fontSize: "13px", fontWeight: 600,
        cursor: "pointer", fontFamily: "inherit",
        display: "flex", alignItems: "center", gap: "4px",
        padding: 0, marginTop: "auto",
        opacity: hovered ? 1 : 0.7,
        transition: "opacity 0.2s",
      }}>
        Coba Sekarang <ChevronRight size={14} />
      </button>
    </div>
  );
}

/* ── Style helpers ── */
function navBtnStyle(variant) {
  if (variant === "primary") return {
    padding: "8px 18px", borderRadius: "10px", border: "none",
    background: "linear-gradient(135deg,#7c3aed,#3b82f6)",
    color: "#fff", fontSize: "13px", fontWeight: 700,
    cursor: "pointer", fontFamily: "inherit",
    display: "flex", alignItems: "center", gap: "6px",
    boxShadow: "0 0 20px rgba(124,58,237,0.3)",
    transition: "all 0.2s ease",
  };
  return {
    padding: "8px 18px", borderRadius: "10px",
    background: "transparent", border: "1px solid rgba(255,255,255,0.1)",
    color: "#c4c4d4", fontSize: "13px", fontWeight: 600,
    cursor: "pointer", fontFamily: "inherit",
    transition: "all 0.2s ease",
  };
}

const sectionBadgeStyle = {
  display: "inline-flex", alignItems: "center", gap: "6px",
  padding: "5px 14px", borderRadius: "99px",
  background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)",
  fontSize: "12px", color: "#a78bfa", fontWeight: 600,
  marginBottom: "20px",
};

const sectionTitleStyle = {
  fontSize: "clamp(26px, 4vw, 42px)", fontWeight: 900, lineHeight: 1.15,
  background: "linear-gradient(135deg,#f0f2ff 0%,#a78bfa 50%,#60a5fa 100%)",
  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
  marginBottom: "16px",
};

const sectionSubStyle = {
  fontSize: "16px", color: "var(--text-muted)", maxWidth: "520px",
  margin: "0 auto", lineHeight: 1.6,
};
