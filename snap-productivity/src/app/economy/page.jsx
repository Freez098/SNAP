"use client";
import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import Link from "next/link";
import {
  Receipt, BarChart3, Target, Camera, Bell,
  TrendingDown, FileBarChart, Sparkles, Wallet,
  ArrowUpRight, ShieldCheck, Zap, Loader2, History, Download,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function EconomyPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const FEATURES = [
    {
      id: 11, href: "/economy/wallet", Icon: Receipt,
      title: "Natural Language Expense",
      desc: lang === "ZH" ? "只需输入'午餐吃了20元的纳西帕丹'即可记录支出。" : lang === "ID" ? "Catat pengeluaran cukup ketik \"Makan nasi padang 20 ribu tadi siang\"." : "Record expenses by typing in natural language.",
      color: "#34d399", grad: "var(--grad-emerald)", tag: "Popular",
    },
    {
      id: 12, href: "/economy/wallet", Icon: Sparkles,
      title: "Auto-Categorization AI",
      desc: lang === "ZH" ? "AI 自动将您的支出分类到正确的类别。" : lang === "ID" ? "AI otomatis klasifikasi pengeluaranmu ke kategori yang tepat." : "AI automatically categorizes your expenses to the right category.",
      color: "#a78bfa", grad: "var(--grad-purple)", tag: "AI",
    },
    {
      id: 13, href: "/economy/analytics", Icon: BarChart3,
      title: lang === "ZH" ? "支出分析" : lang === "ID" ? "Spending Analytics" : "Spending Analytics",
      desc: lang === "ZH" ? "可视化每日支出趋势，按类别查看支出分布图表。" : lang === "ID" ? "Visualisasi tren pengeluaran harian & grafik distribusi per kategori." : "Visualize daily spending trends and category distribution charts.",
      color: "#fb7185", grad: "var(--grad-rose)", tag: null,
    },
    {
      id: 14, href: "/economy/goals", Icon: Target,
      title: lang === "ZH" ? "智能储蓄目标" : lang === "ID" ? "Smart Saving Goal" : "Smart Saving Goal",
      desc: lang === "ZH" ? "计算每天需要存多少钱才能达到目标。" : lang === "ID" ? "Hitung berapa yang harus disisihkan per bulan untuk target belianmu." : "Calculate how much to set aside daily to reach your saving target.",
      color: "#fbbf24", grad: "var(--grad-amber)", tag: null,
    },
    {
      id: 15, href: "/economy/analytics", Icon: Zap,
      title: lang === "ZH" ? "AI 节约评分" : lang === "ID" ? "AI Saving Score" : "AI Saving Score",
      desc: lang === "ZH" ? "AI 实时评估你的财务健康状况并给出评分。" : lang === "ID" ? "AI menilai kesehatan finansialmu secara real-time & memberi skor 0–100." : "AI evaluates your financial health in real-time and gives a score 0–100.",
      color: "#fb7185", grad: "var(--grad-rose)", tag: "AI",
    },
    {
      id: 16, href: "/economy/history", Icon: History,
      title: lang === "ZH" ? "支出历史" : lang === "ID" ? "Spending History" : "Spending History",
      desc: lang === "ZH" ? "按日期浏览所有支出记录，支持搜索和筛选。" : lang === "ID" ? "Lihat semua riwayat pengeluaran per hari, lengkap dengan search & filter." : "Browse all expense history grouped by day, with search & filter.",
      color: "#60a5fa", grad: "var(--grad-blue)", tag: null,
    },
    {
      id: 17, href: "/economy/scanner", Icon: Camera,
      title: "Receipt Scanner (OCR)",
      desc: lang === "ZH" ? "拍摄小票，AI 读取总额和商品，自动录入数据库。" : lang === "ID" ? "Foto struk, AI baca total & item, masuk database otomatis." : "Photo receipt, AI reads total & items, enters database automatically.",
      color: "#22d3ee", grad: "var(--grad-cyan)", tag: "OCR",
    },
    {
      id: 18, href: "/economy/subscriptions", Icon: Bell,
      title: "Subscription Tracker",
      desc: lang === "ZH" ? "检测定期订阅并在账单日期前提醒您。" : lang === "ID" ? "Deteksi langganan rutin dan ingatkan sebelum tanggal tagihan." : "Detect regular subscriptions and remind before billing date.",
      color: "#a78bfa", grad: "var(--grad-purple)", tag: null,
    },
    {
      id: 19, href: "/economy/daily-limit", Icon: TrendingDown,
      title: "Daily Spending Limit",
      desc: lang === "ZH" ? "智能计算今天可以花费的最大金额。" : lang === "ID" ? "Hitung batas maksimal uang yang boleh dipakai hari ini secara cerdas." : "Intelligently calculate the maximum money you can spend today.",
      color: "#34d399", grad: "var(--grad-emerald)", tag: null,
    },
    {
      id: 20, href: "/economy/reports", Icon: Download,
      title: lang === "ZH" ? "导出财务报告" : lang === "ID" ? "Export Laporan" : "Export Report",
      desc: lang === "ZH" ? "将所有支出记录导出为 PDF 或 Excel 格式。" : lang === "ID" ? "Ekspor semua riwayat pengeluaran ke PDF atau Excel dengan mudah." : "Export your full expense history to PDF or Excel in one click.",
      color: "#fbbf24", grad: "var(--grad-amber)", tag: "Export",
    },
  ];

  const [econData, setEconData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/stats", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          setEconData(json.economy);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    fetchStats();
  }, []);

  const balance = econData?.balance || 0;
  const totalSpent = econData?.totalSpent || 0;
  const monthlyBudget = econData?.monthlyBudget || 0;
  const budgetLeft = Math.max(monthlyBudget - totalSpent, 0);
  const budgetUsedPct = monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0;
  const status = budgetUsedPct > 80 ? "boros" : budgetUsedPct > 55 ? "wajar" : "hemat";
  const statusCfg = {
    boros:  { label: t.statusBoros, color: "#fb7185", bg: "rgba(244,63,94,0.12)" },
    wajar:  { label: t.statusWajar, color: "#fbbf24", bg: "rgba(245,158,11,0.12)" },
    hemat:  { label: t.statusHemat, color: "#34d399", bg: "rgba(16,185,129,0.12)" },
  }[status];

  return (
    <div className="page-shell">
      <Topbar title={lang === "ZH" ? "智能经济" : lang === "ID" ? "Smart Economy" : "Smart Economy"} subtitle={lang === "ZH" ? "10 项 AI 功能助力财务健康" : lang === "ID" ? "10 Fitur AI untuk Kesehatan Finansialmu" : "10 AI-Powered Features for Financial Health"} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* ══ Module Header ══ */}
          <div className={budgetUsedPct >= 100 ? "danger-pop-out" : "animate-pop-out"} style={{
            position: "relative", overflow: "hidden",
            borderRadius: "20px", padding: "28px",
            background: budgetUsedPct >= 100
              ? "linear-gradient(135deg, rgba(225,29,72,0.18) 0%, rgba(244,63,94,0.08) 100%)"
              : "linear-gradient(135deg, rgba(5,150,105,0.18) 0%, rgba(16,185,129,0.1) 100%)",
            border: budgetUsedPct >= 100
              ? "1px solid rgba(225,29,72,0.4)"
              : "1px solid rgba(5,150,105,0.22)",
          }}>
            <div style={{
              position: "absolute", top: "-50px", right: "-30px",
              width: "220px", height: "220px", borderRadius: "50%",
              background: budgetUsedPct >= 100
                ? "radial-gradient(circle, rgba(225,29,72,0.25) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(5,150,105,0.25) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />

            <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "7px",
                padding: "5px 12px", borderRadius: "99px",
                background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.25)",
                width: "fit-content",
              }}>
                <Wallet size={12} style={{ color: "var(--emerald-400)" }} />
                <span style={{ fontSize: "11.5px", fontWeight: 600, color: "var(--emerald-400)" }}>Module 3</span>
              </div>

              <h2 className="font-display" style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 800, lineHeight: 1.15 }}>
                {t.economyDashboard}
              </h2>
              <p style={{ fontSize: "13.5px", color: "var(--text-muted)", maxWidth: "460px", lineHeight: 1.65 }}>
                {t.economyDesc}
              </p>

              {loading ? (
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px", color: "var(--text-faint)", fontSize: "13px" }}>
                  <Loader2 size={16} className="animate-spin" /> {t.loadingEconomy}
                </div>
              ) : (
                <div style={{
                  display: "grid", gap: "12px",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  marginTop: "6px",
                }}>
                  {[
                    { label: t.currentBalance, val: formatCurrency(balance),    color: "var(--emerald-400)", icon: Wallet },
                    { label: t.budgetUsed,     val: `${budgetUsedPct}%`,        color: budgetUsedPct > 80 ? "#fb7185" : "#fbbf24", icon: TrendingDown },
                    { label: t.budgetLeft,     val: formatCurrency(budgetLeft), color: "var(--blue-400)",    icon: ShieldCheck },
                    { label: t.status,         val: statusCfg.label,            color: statusCfg.color,      icon: Zap, isBadge: true, badgeBg: statusCfg.bg },
                  ].map(s => (
                    <div key={s.label} style={{
                      padding: "12px 14px", borderRadius: "12px",
                      background: "rgba(0,0,0,0.2)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      backdropFilter: "blur(12px)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "5px", marginBottom: "4px" }}>
                        <s.icon size={11} style={{ color: s.color, opacity: 0.8 }} />
                        <span style={{ fontSize: "10.5px", color: "var(--text-faint)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {s.label}
                        </span>
                      </div>
                      {s.isBadge ? (
                        <span style={{
                          fontSize: "13px", fontWeight: 700, padding: "3px 9px", borderRadius: "99px",
                          background: s.badgeBg, color: s.color, display: "inline-block",
                        }}>{s.val}</span>
                      ) : (
                        <p className="font-display" style={{ fontSize: "17px", fontWeight: 800, color: s.color }}>
                          {s.val}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Quick links */}
              {!loading && (
                <div style={{ display: "flex", gap: "10px", marginTop: "4px", flexWrap: "wrap" }}>
                  <Link href="/economy/wallet" style={{ fontSize: "12px", fontWeight: 700, color: "var(--emerald-400)", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", background: "rgba(16,185,129,0.1)", borderRadius: "99px", border: "1px solid rgba(16,185,129,0.2)" }}>
                    <Wallet size={12} /> {t.openWallet} <ArrowUpRight size={11} />
                  </Link>
                  <Link href="/economy/history" style={{ fontSize: "12px", fontWeight: 700, color: "var(--blue-400)", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", background: "rgba(96,165,250,0.1)", borderRadius: "99px", border: "1px solid rgba(96,165,250,0.2)" }}>
                    <History size={12} /> {lang === "ZH" ? "历史" : lang === "ID" ? "Riwayat" : "History"} <ArrowUpRight size={11} />
                  </Link>
                  <Link href="/economy/subscriptions" style={{ fontSize: "12px", fontWeight: 700, color: "var(--purple-400)", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", background: "rgba(139,92,246,0.1)", borderRadius: "99px", border: "1px solid rgba(139,92,246,0.2)" }}>
                    <Bell size={12} /> {t.subscriptions} <ArrowUpRight size={11} />
                  </Link>
                  <Link href="/economy/reports" style={{ fontSize: "12px", fontWeight: 700, color: "#fbbf24", textDecoration: "none", display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", background: "rgba(251,191,36,0.1)", borderRadius: "99px", border: "1px solid rgba(251,191,36,0.2)" }}>
                    <Download size={12} /> {lang === "ZH" ? "导出" : lang === "ID" ? "Export" : "Export"} <ArrowUpRight size={11} />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* ══ Feature Grid ══ */}
          <div style={{
            display: "grid", gap: "14px",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
          }}>
            {FEATURES.map((f, i) => (
              <Link key={f.id} href={f.href}
                className="fade-in-up"
                style={{ animationDelay: `${i * 45}ms`, display: "block", height: "100%" }}
              >
                <div className="feature-card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "11px",
                      background: f.grad,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: `0 0 18px ${f.color}40`,
                    }}>
                      <f.Icon size={17} color="#fff" strokeWidth={1.8} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {f.tag && (
                        <span style={{
                          fontSize: "10px", fontWeight: 700, padding: "3px 8px",
                          borderRadius: "99px", background: `${f.color}20`,
                          color: f.color, letterSpacing: "0.03em",
                        }}>{f.tag}</span>
                      )}
                      <span style={{
                        fontSize: "10px", fontWeight: 600, padding: "3px 7px",
                        borderRadius: "99px",
                        background: "rgba(255,255,255,0.06)",
                        color: "var(--text-faint)",
                        border: "1px solid var(--border-1)",
                      }}>#{f.id}</span>
                    </div>
                  </div>
                  <h3 style={{ fontSize: "13.5px", fontWeight: 700, marginBottom: "6px", lineHeight: 1.35 }}>{f.title}</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.6, flex: 1 }}>{f.desc}</p>
                  <div style={{
                    display: "flex", alignItems: "center", gap: "4px",
                    marginTop: "14px", color: f.color,
                    fontSize: "12px", fontWeight: 600,
                  }}>
                    {t.openFeature} <ArrowUpRight size={12} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
