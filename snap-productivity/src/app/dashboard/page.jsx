"use client";

import Topbar from "@/components/shared/Topbar";
import {
  BookOpen, Wallet, TrendingDown, Target, Brain, ArrowUpRight,
  CheckCircle2, Sparkles, Activity, Zap, Flame, Loader2,
  PieChart, BookMarked, GraduationCap, Clock, ChevronRight,
  TrendingUp, BarChart3, LayoutGrid, Folder, CreditCard, CalendarCheck
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { formatCurrency, getGreeting } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { useAuthStore } from "@/store/auth-store";
import { useModelStore } from "@/store/model-store";
import { useRouter } from "next/navigation";
import { translations } from "@/lib/translations";

function MiniSparkline({ color }) {
  return (
    <svg width="60" height="24" viewBox="0 0 60 24" fill="none">
      <path d="M1 23L12 18L24 21L36 8L48 12L59 1" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DonutChart({ data, size = 140, thickness = 22 }) {
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const total = data.reduce((a, d) => a + d.amount, 0) || 1;
  let offset = 0;
  const GAP = 4;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
      {data.map((d, i) => {
        const pct = d.amount / total;
        const len = pct * circ - GAP;
        const dash = `${Math.max(len, 0)} ${circ}`;
        const seg = (
          <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={thickness} strokeDasharray={dash} strokeDashoffset={-offset} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${d.color}40)` }} />
        );
        offset += pct * circ;
        return seg;
      })}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={thickness} />
    </svg>
  );
}

export default function DashboardPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const user = useAuthStore(s => s.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const defaultInsight = lang === "EN" 
    ? "• Completed 80% of study materials\n• Wallet limit is safe\n• Keep up the momentum! 🚀" 
    : (lang === "ZH" ? "• 学习进度已完成 80%\n• 钱包限额安全\n• 保持动力！🚀" : "• Kamu sudah menyelesaikan 80% materi\n• Pengeluaran masih dalam batas aman\n• Pertahankan semangatmu! 🚀");
  const [aiInsight, setAiInsight] = useState(defaultInsight);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    async function fetchAllStats() {
      try {
        const res = await fetch("/api/dashboard/stats", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    
    fetchAllStats();

    // Real-time sync: poll every 30 seconds
    const interval = setInterval(fetchAllStats, 30000);
    
    // Refresh when user comes back to the tab
    const handleFocus = () => fetchAllStats();
    window.addEventListener("focus", handleFocus);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const handleAskAI = async () => {
    setAnalyzing(true);
    setAiInsight(lang === "EN" ? "Analyzing your learning and spending patterns..." : (lang === "ZH" ? "正在分析您的学习和消费模式..." : "Menganalisis pola belajar dan pengeluaran Anda..."));
    
    const { economy, learning } = data || {
      economy: { balance: 0, monthlyBudget: 0, totalSpent: 0, recentExpenses: [], categoryBreakdown: [] },
      learning: { totalRoadmaps: 0, activeRoadmap: null, totalFlashcards: 0, masteredCards: 0, studyStreak: 12, totalProjects: 0 }
    };

    try {
      const financeInfo = `Saldo: ${formatCurrency(economy.balance)}, Anggaran Bulanan: ${formatCurrency(economy.monthlyBudget)}, Total Pengeluaran: ${formatCurrency(economy.totalSpent)}, Batas Harian: ${formatCurrency(economy.dailyLimit || 50000)}.`;
      const learningInfo = `Roadmap Aktif: ${learning.activeRoadmap ? `${learning.activeRoadmap.topic} (Progres ${learning.activeRoadmap.completedSteps}/${learning.activeRoadmap.totalSteps} langkah selesai)` : "Belum ada"}. Proyek Akademik Aktif: ${learning.totalProjects}. Flashcard Dikuasai: ${learning.masteredCards}/${learning.totalFlashcards}.`;

      const prompt = `Analisis data mahasiswa berikut secara kritis untuk memberikan AI Insight & Strategy:
- Finansial: ${financeInfo}
- Akademik: ${learningInfo}

Berikan ringkasan dalam 3 poin bullet (•) singkat (maksimal 20 kata per poin):
1. Kelebihan (apa yang sudah bagus dari data keuangan/akademik di atas) dengan emoji 👍 atau relevan.
2. Kekurangan (apa yang kurang/perlu diperbaiki dari data di atas, misalnya budget mepet, saldo tipis, atau progres roadmap/proyek seret) dengan emoji ⚠️ atau relevan.
3. Saran konkret untuk melangkah ke depan dengan emoji 🚀 atau relevan.

Balas dalam Bahasa ${lang === "ID" ? "Indonesia" : lang === "ZH" ? "Mandarin (Simplified)" : "Inggris"}. Jangan ada teks pembuka atau penutup, langsung berikan 3 bullet point saja.`;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: [{ role: "user", content: prompt }] 
        })
      });
      
      if (res.ok) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let aiText = "";
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          aiText += decoder.decode(value, { stream: true });
          const cleanText = aiText.split("SUGGESTION:")[0].trim();
          setAiInsight(cleanText);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 429 || errData.error === "QUOTA_EXCEEDED") {
           useModelStore.getState().setExhausted(useModelStore.getState().model, true);
        }
        throw new Error("API Error");
      }
    } catch (e) {
      setAiInsight(lang === "EN" ? "Failed to reach AI. Please try again." : (lang === "ZH" ? "无法连接 AI。请重试。" : "Gagal menghubungi AI. Coba lagi nanti."));
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#05050d" }}>
        <Loader2 className="animate-spin text-purple-500" size={40} />
      </div>
    );
  }

  const { economy, learning, subscriptions, schedule } = data || {
    economy: { balance: 0, monthlyBudget: 0, totalSpent: 0, recentExpenses: [], categoryBreakdown: [] },
    learning: { totalRoadmaps: 0, activeRoadmap: null, totalFlashcards: 0, masteredCards: 0, studyStreak: 0 },
    subscriptions: { total: 0, nextDueName: null, nextDueIcon: null, daysUntilNextBill: null, monthlyTotal: 0 },
    schedule: { totalTasks: 0, doneTasks: 0, hasScheduleToday: false }
  };

  const budgetUsedPct = Math.min(Math.round((economy.totalSpent / (economy.monthlyBudget || 1)) * 100), 100);

  return (
    <main style={{ flex: 1, overflowY: "auto", background: "var(--bg-deep)" }}>
      <Topbar title="SNAP Center" subtitle={getGreeting(lang)} />

      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: "1600px", margin: "0 auto" }}>
        
        {/* ── Premium Banner ── */}
        <div className="animate-pop-out flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between" style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.18) 0%, rgba(79,70,229,0.08) 100%)",
          border: "1px solid rgba(124,58,237,0.25)",
          borderRadius: "32px", padding: "clamp(20px, 4vw, 40px)", marginBottom: "clamp(20px, 4vw, 40px)",
          position: "relative", overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
        }}>
          <div style={{ position: "absolute", bottom: "-50px", right: "20%", width: "200px", height: "200px", background: "var(--grad-purple)", filter: "blur(100px)", opacity: 0.2 }} />
          <div style={{ zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <span style={{ padding: "4px 12px", background: "rgba(139,92,246,0.2)", color: "var(--purple-400)", borderRadius: "99px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em" }}>PREMIUM AI SUITE</span>
            </div>
            <h1 style={{ fontSize: "38px", fontWeight: 900, color: "#fff", lineHeight: 1.1 }}>
              {t.welcomeBack}, {user?.name?.split(" ")[0] || "User"}! <span style={{ opacity: 0.5 }}>✨</span>
            </h1>
            <p style={{ color: "var(--text-muted)", marginTop: "12px", fontSize: "16px", maxWidth: "500px" }}>
              {lang === "EN" ? "Your finances are on track and your academic growth is soaring." : (lang === "ZH" ? "您的财务状况处于正轨，学术成长正在飙升。" : "Keuanganmu terkendali dan akademikmu meningkat pesat.")}
            </p>
          </div>
          <div className="hidden lg:flex" style={{ gap: "40px" }}>
             <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "11px", color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{t.balance.toUpperCase()}</p>
                <p style={{ fontSize: "28px", fontWeight: 900, color: "#fff" }}>{formatCurrency(economy.balance)}</p>
             </div>
             <div style={{ width: "1px", height: "50px", background: "rgba(255,255,255,0.1)" }} />
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "11px", color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{lang === "EN" ? "ROADMAP PROGRESS" : (lang === "ZH" ? "路线图进度" : "PROGRES ROADMAP")}</p>
                <p style={{ fontSize: "28px", fontWeight: 900, color: "var(--purple-400)" }}>{learning.activeRoadmap ? learning.activeRoadmap.completedSteps : 0}<span style={{ opacity: 0.3, fontSize: "16px" }}>/{learning.activeRoadmap ? learning.activeRoadmap.totalSteps : 0}</span></p>
              </div>
             <div style={{ width: "1px", height: "50px", background: "rgba(255,255,255,0.1)" }} />
             <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "11px", color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{t.streak.toUpperCase()}</p>
                <p style={{ fontSize: "28px", fontWeight: 900, color: "var(--amber-400)", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                   <Flame size={24} /> {learning.studyStreak} <span style={{ opacity: 0.5, fontSize: "16px" }}>{lang === "EN" ? "Days" : (lang === "ZH" ? "天" : "Hari")}</span>
                </p>
             </div>
          </div>
        </div>

        {/* ── 4-Card Hero Grid ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px", marginBottom: "40px" }} className="stagger">
          <Link href="/economy/wallet" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(139,92,246,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(139,92,246,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(139,92,246,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Wallet size={22} className="text-purple-400" />
                </div>
                <MiniSparkline color="var(--purple-400)" />
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "AVAILABLE BALANCE" : (lang === "ZH" ? "可用余额" : "SALDO TERSEDIA")}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{formatCurrency(economy.balance)}</h2>
            </div>
          </Link>

          <Link href="/economy/wallet" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: budgetUsedPct >= 90 ? "linear-gradient(135deg, rgba(225, 29, 72, 0.1) 0%, rgba(0,0,0,0.2) 100%)" : "linear-gradient(145deg, rgba(244,63,94,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: budgetUsedPct >= 90 ? "1px solid rgba(225, 29, 72, 0.8)" : "1px solid rgba(244,63,94,0.2)", cursor: "pointer", transition: "all 0.3s", animation: budgetUsedPct >= 90 ? "dangerPulse 2s infinite" : "none" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(244,63,94,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(244,63,94,0.15)", border: "1px solid rgba(244,63,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <TrendingDown size={22} className="text-rose-400" />
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: "10px", color: "var(--text-faint)" }}>{lang === "EN" ? "LIMIT USED" : (lang === "ZH" ? "已用额度" : "BATAS TERPAKAI")}</p>
                  <p style={{ fontSize: "14px", fontWeight: 700, color: budgetUsedPct > 80 ? "var(--rose-400)" : "#fff" }}>{budgetUsedPct}%</p>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{t.remaining.toUpperCase()}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{formatCurrency(Math.max(economy.monthlyBudget - economy.totalSpent, 0))}</h2>
            </div>
          </Link>

          <Link href="/learning/roadmap" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(52,211,153,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(52,211,153,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(52,211,153,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <GraduationCap size={22} className="text-emerald-400" />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: "rgba(52,211,153,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <ArrowUpRight size={12} className="text-emerald-400" />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "var(--emerald-400)", letterSpacing: "0.05em" }}>ON TRACK</span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "ACTIVE ROADMAPS" : (lang === "ZH" ? "活跃路线图" : "ROADMAP AKTIF")}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{learning.totalRoadmaps} <span style={{ fontSize: "14px", color: "var(--text-faint)", fontWeight: 400 }}>{lang === "EN" ? "Plans" : (lang === "ZH" ? "个计划" : "Rencana")}</span></h2>
            </div>
          </Link>

          <Link href="/learning/roadmap" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(59,130,246,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(59,130,246,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(59,130,246,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={22} className="text-blue-400" />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: "rgba(59,130,246,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Brain size={12} className="text-blue-400" />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "var(--blue-400)", letterSpacing: "0.05em" }}>GROWING</span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "MASTERY LEVEL" : (lang === "ZH" ? "掌握水平" : "TINGKAT PENGUASAAN")}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{learning.activeRoadmap ? Math.round((learning.activeRoadmap.completedSteps / (learning.activeRoadmap.totalSteps || 1)) * 100) : 0}%</h2>
            </div>
          </Link>

          <Link href="/learning/planner" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(234,179,8,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(234,179,8,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(234,179,8,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(234,179,8,0.15)", border: "1px solid rgba(234,179,8,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Folder size={22} className="text-yellow-400" />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: "rgba(234,179,8,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Clock size={12} className="text-yellow-400" />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "var(--yellow-400)", letterSpacing: "0.05em" }}>IN PROGRESS</span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "ACTIVE PROJECTS" : (lang === "ZH" ? "进行中项目" : "PROYEK AKTIF")}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{learning.totalProjects} <span style={{ fontSize: "14px", color: "var(--text-faint)", fontWeight: 400 }}>{lang === "EN" ? "Tasks" : (lang === "ZH" ? "个任务" : "Tugas")}</span></h2>
            </div>
          </Link>

          <Link href="/economy/goals" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(14,165,233,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(14,165,233,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(14,165,233,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(14,165,233,0.15)", border: "1px solid rgba(14,165,233,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Target size={22} className="text-sky-400" />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: "rgba(14,165,233,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Target size={12} className="text-sky-400" />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "var(--sky-400)", letterSpacing: "0.05em" }}>FOCUSED</span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>{t.goals.toUpperCase()}</p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>{economy.totalSavingGoals} <span style={{ fontSize: "14px", color: "var(--text-faint)", fontWeight: 400 }}>{lang === "EN" ? "Active" : (lang === "ZH" ? "活跃" : "Aktif")}</span></h2>
            </div>
          </Link>

          {/* ── Active Subscriptions Card ── */}
          <Link href="/economy/subscriptions" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(251,146,60,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: subscriptions?.daysUntilNextBill !== null && subscriptions.daysUntilNextBill <= 3 ? "1px solid rgba(251,146,60,0.6)" : "1px solid rgba(251,146,60,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(251,146,60,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(251,146,60,0.15)", border: "1px solid rgba(251,146,60,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CreditCard size={22} style={{ color: "#fb923c" }} />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: subscriptions?.daysUntilNextBill !== null && subscriptions.daysUntilNextBill <= 3 ? "rgba(251,146,60,0.25)" : "rgba(251,146,60,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <CreditCard size={12} style={{ color: "#fb923c" }} />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "#fb923c", letterSpacing: "0.05em" }}>
                    {subscriptions?.daysUntilNextBill !== null && subscriptions.daysUntilNextBill <= 3
                      ? (lang === "EN" ? "DUE SOON" : lang === "ZH" ? "即将到期" : "SEGERA JATUH TEMPO")
                      : (lang === "EN" ? "ACTIVE" : lang === "ZH" ? "活跃" : "AKTIF")}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>
                {lang === "EN" ? "ACTIVE SUBSCRIPTIONS" : lang === "ZH" ? "活跃订阅" : "LANGGANAN AKTIF"}
              </p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>
                {subscriptions?.total ?? 0} <span style={{ fontSize: "14px", color: "var(--text-faint)", fontWeight: 400 }}>{lang === "EN" ? "Active" : lang === "ZH" ? "活跃" : "Aktif"}</span>
              </h2>
              {subscriptions?.nextDueName && (
                <p style={{ fontSize: "11px", color: "#fb923c", marginTop: "8px", fontWeight: 600 }}>
                  {subscriptions.nextDueIcon && <span style={{ marginRight: 4 }}>{subscriptions.nextDueIcon}</span>}
                  {subscriptions.nextDueName} · {subscriptions.daysUntilNextBill <= 0
                    ? (lang === "EN" ? "Due today!" : lang === "ZH" ? "今天到期！" : "Jatuh tempo hari ini!")
                    : `${subscriptions.daysUntilNextBill}d`}
                </p>
              )}
            </div>
          </Link>

          {/* ── Today's Schedule Card ── */}
          <Link href="/learning/schedule" style={{ textDecoration: "none" }} className="animate-pop-out">
            <div style={{ padding: "28px", borderRadius: "28px", background: "linear-gradient(145deg, rgba(168,85,247,0.1) 0%, rgba(0,0,0,0.2) 100%)", border: "1px solid rgba(168,85,247,0.2)", cursor: "pointer", transition: "all 0.3s" }} className="hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(168,85,247,0.15)]">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(168,85,247,0.15)", border: "1px solid rgba(168,85,247,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CalendarCheck size={22} style={{ color: "#a855f7" }} />
                </div>
                <div style={{ padding: "4px 8px", borderRadius: "6px", background: "rgba(168,85,247,0.1)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <CalendarCheck size={12} style={{ color: "#a855f7" }} />
                  <span style={{ fontSize: "10px", fontWeight: 800, color: "#a855f7", letterSpacing: "0.05em" }}>
                    {lang === "EN" ? "TODAY" : lang === "ZH" ? "今天" : "HARI INI"}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", fontWeight: 600 }}>
                {lang === "EN" ? "TODAY'S SCHEDULE" : lang === "ZH" ? "今日日程" : "JADWAL HARI INI"}
              </p>
              <h2 style={{ fontSize: "26px", fontWeight: 800, color: "#fff", marginTop: "4px" }}>
                {schedule?.totalTasks ?? 0} <span style={{ fontSize: "14px", color: "var(--text-faint)", fontWeight: 400 }}>{lang === "EN" ? "Tasks" : lang === "ZH" ? "个任务" : "Tugas"}</span>
              </h2>
              {schedule?.totalTasks > 0 && (
                <p style={{ fontSize: "11px", color: "#a855f7", marginTop: "8px", fontWeight: 600 }}>
                  ✓ {schedule.doneTasks}/{schedule.totalTasks} {lang === "EN" ? "done" : lang === "ZH" ? "完成" : "selesai"}
                </p>
              )}
              {!schedule?.hasScheduleToday && (
                <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "8px" }}>
                  {lang === "EN" ? "No schedule yet" : lang === "ZH" ? "尚无日程" : "Belum ada jadwal"}
                </p>
              )}
            </div>
          </Link>
        </div>

        {/* ── Main Dynamic Grid ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-8 stagger">
          
          <section className="animate-pop-out" style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
             {/* Spending Distribution */}
             <div style={{ padding: "32px", borderRadius: "32px", background: "linear-gradient(145deg, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.3) 100%)", border: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: "32px", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
                <div style={{ position: "relative" }}>
                   <DonutChart data={economy.categoryBreakdown.length > 0 ? economy.categoryBreakdown : [{ amount: 1, color: "rgba(255,255,255,0.05)" }]} />
                   <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <p style={{ fontSize: "20px", fontWeight: 900, color: "#fff" }}>{economy.recentExpenses.length}</p>
                      <p style={{ fontSize: "10px", color: "var(--text-faint)" }}>LOGS</p>
                   </div>
                </div>
                <div style={{ flex: 1 }}>
                   <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#fff", marginBottom: "6px" }}>{lang === "EN" ? "Spending Analysis" : (lang === "ZH" ? "消费分配分析" : "Analisis Pengeluaran")}</h3>
                   <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "20px" }}>
                     {lang === "EN" ? `You are managing ${economy.categoryBreakdown.length} categories effectively.` : (lang === "ZH" ? `你正在有效地管理 ${economy.categoryBreakdown.length} 个消费类别。` : `Kamu mengelola ${economy.categoryBreakdown.length} kategori dengan efektif.`)}
                   </p>
                   <Link href="/economy/wallet" style={{ padding: "10px 20px", borderRadius: "12px", background: "rgba(255,255,255,0.05)", color: "#fff", textDecoration: "none", fontSize: "12px", fontWeight: 700, border: "1px solid var(--border-1)", transition: "all 0.2s" }} className="hover:bg-white/10 hover:border-white/20">{t.viewDetails}</Link>
                </div>
             </div>

             {/* Recent Cashflow */}
             <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                  <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff" }}>{t.recentTransactions}</h3>
                  <Link href="/economy/wallet" style={{ fontSize: "13px", color: "var(--purple-400)", textDecoration: "none", fontWeight: 700 }}>{lang === "EN" ? "View All" : (lang === "ZH" ? "查看全部" : "Lihat Semua")}</Link>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                   {economy.recentExpenses.slice(0, 3).map(exp => (
                      <div key={exp.id} className="surface-hover" style={{ padding: "18px 24px", borderRadius: "22px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: "18px" }}>
                         <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" }}>{exp.emoji}</div>
                         <div style={{ flex: 1 }}><p style={{ fontSize: "14.5px", fontWeight: 700, color: "#fff" }}>{exp.description}</p></div>
                         <span style={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>-{formatCurrency(exp.amount)}</span>
                      </div>
                   ))}
                </div>
             </div>
          </section>

          <aside className="animate-pop-out" style={{ display: "flex", flexDirection: "column", gap: "32px", animationDelay: "150ms" }}>
             {/* Active Focus */}
             {learning.activeRoadmap ? (
                <div style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)", padding: "32px", borderRadius: "32px", border: "1px solid rgba(52,211,153,0.3)", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)", position: "relative", overflow: "hidden" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "24px" }}><div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "rgba(52,211,153,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><BookMarked size={22} className="text-emerald-400" /></div><h4 style={{ fontSize: "14px", fontWeight: 800, color: "var(--emerald-400)" }}>{lang === "EN" ? "ACTIVE FOCUS" : (lang === "ZH" ? "当前关注" : "FOKUS AKTIF")}</h4></div>
                   <h3 style={{ fontSize: "22px", fontWeight: 900, color: "#fff", marginBottom: "24px" }}>{learning.activeRoadmap.topic}</h3>
                   <button onClick={() => router.push("/learning/roadmap")} style={{ width: "100%", padding: "14px", borderRadius: "16px", background: "var(--grad-purple)", color: "#fff", fontWeight: 700, fontSize: "14px", cursor: "pointer", border: "none" }}>{lang === "EN" ? "Continue Learning" : (lang === "ZH" ? "继续学习" : "Lanjutkan Belajar")}</button>
                </div>
             ) : (
                <div className="surface-glow" style={{ padding: "32px", borderRadius: "32px", border: "1px dashed var(--border-1)", textAlign: "center" }}>
                   <Link href="/learning/roadmap" style={{ color: "var(--purple-400)", textDecoration: "none", fontWeight: 700 }}>{lang === "EN" ? "+ Create First Roadmap" : (lang === "ZH" ? "+ 生成第一个路线图" : "+ Buat Roadmap Pertama")}</Link>
                </div>
             )}

             <div style={{ background: "rgba(139,92,246,0.05)", padding: "28px", borderRadius: "32px", border: "1px solid rgba(139,92,246,0.15)" }}>
                <h4 style={{ fontSize: "15px", fontWeight: 800, color: "#fff", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}><Sparkles size={18} className="text-amber-400" /> {t.aiInsightTitle}</h4>
                <p style={{ fontSize: "13px", color: analyzing ? "var(--purple-400)" : "rgba(255,255,255,0.7)", lineHeight: 1.6, marginBottom: "20px", transition: "color 0.3s", fontStyle: analyzing ? "italic" : "normal", whiteSpace: "pre-line" }}>
                   {aiInsight}
                </p>
                <button 
                  onClick={handleAskAI} 
                  disabled={analyzing}
                  style={{ width: "100%", padding: "12px", borderRadius: "12px", background: analyzing ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)", color: "#fff", border: "1px solid var(--border-1)", fontSize: "12px", fontWeight: 700, cursor: analyzing ? "not-allowed" : "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: "8px" }}
                >
                  {analyzing ? <Loader2 size={16} className="animate-spin" /> : <><Activity size={16} /> {lang === "EN" ? "Analyze Pattern" : (lang === "ZH" ? "分析模式" : "Analisis Pola")}</>}
                </button>
             </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
