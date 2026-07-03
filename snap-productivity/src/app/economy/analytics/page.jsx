"use client";
import Topbar from "@/components/shared/Topbar";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  BarChart3, Activity, PieChart, TrendingUp, TrendingDown,
  Wallet, Zap, FileDown, Lightbulb, Loader2, RefreshCw,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";
import { useModelStore } from "@/store/model-store";

// ── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

// ── SVG Area Chart ───────────────────────────────────────────────────────────
function AreaChart({ data }) {
  const [tooltip, setTooltip] = useState(null);
  const svgRef = useRef(null);

  const W = 560, H = 180, PAD_LEFT = 8, PAD_RIGHT = 8, PAD_TOP = 16, PAD_BOTTOM = 0;
  const plotW = W - PAD_LEFT - PAD_RIGHT;
  const plotH = H - PAD_TOP - PAD_BOTTOM;

  const max = Math.max(...data.map((d) => d.amount), 1);
  const pts = data.map((d, i) => ({
    x: PAD_LEFT + (i / Math.max(data.length - 1, 1)) * plotW,
    y: PAD_TOP + plotH - (d.amount / max) * plotH,
    ...d,
  }));

  const toPath = (points) => {
    if (points.length < 2) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const cp1x = (points[i].x + points[i + 1].x) / 2;
      const cp1y = points[i].y;
      const cp2x = (points[i].x + points[i + 1].x) / 2;
      const cp2y = points[i + 1].y;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${points[i + 1].x} ${points[i + 1].y}`;
    }
    return d;
  };

  const linePath = toPath(pts);
  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`
      : "";

  const handleMouseMove = useCallback(
    (e) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect || pts.length === 0) return;
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      let closest = pts[0], minDist = Infinity;
      pts.forEach((p) => {
        const dist = Math.abs(p.x - mx);
        if (dist < minDist) { minDist = dist; closest = p; }
      });
      setTooltip(closest);
    },
    [pts]
  );

  return (
    <div style={{ position: "relative", width: "100%", overflow: "hidden" }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: "100%", height: 180, display: "block", cursor: "crosshair" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={PAD_LEFT} y1={PAD_TOP + plotH * (1 - f)}
            x2={W - PAD_RIGHT} y2={PAD_TOP + plotH * (1 - f)}
            stroke="rgba(255,255,255,0.04)" strokeWidth="1"
          />
        ))}

        {areaPath && <path d={areaPath} fill="url(#areaGrad)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />
        )}

        {pts.map((p, i) => (
          <circle
            key={i}
            cx={p.x} cy={p.y}
            r={tooltip?.day === p.day ? 5 : 3}
            fill={tooltip?.day === p.day ? "#8b5cf6" : "rgba(139,92,246,0.6)"}
            stroke="rgba(139,92,246,0.3)"
            strokeWidth="1"
            style={{ transition: "r 0.15s, fill 0.15s" }}
          />
        ))}

        {tooltip && (
          <line
            x1={tooltip.x} y1={PAD_TOP}
            x2={tooltip.x} y2={H}
            stroke="rgba(139,92,246,0.4)"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
        )}
      </svg>

      {tooltip && (
        <div style={{
          position: "absolute",
          top: Math.max(0, (tooltip.y / H) * 180 - 48),
          left: `${Math.min(Math.max(((tooltip.x / W) * 100), 5), 80)}%`,
          transform: "translateX(-50%)",
          background: "var(--bg-surface)",
          border: "1px solid rgba(139,92,246,0.4)",
          borderRadius: 10,
          padding: "6px 12px",
          fontSize: 12,
          fontWeight: 700,
          color: "var(--text-primary)",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          zIndex: 10,
        }}>
          <span style={{ color: "var(--purple-400)", marginRight: 4 }}>{tooltip.day}</span>
          {formatCurrency(tooltip.amount)}
        </div>
      )}
    </div>
  );
}

// ── SVG Donut Chart ──────────────────────────────────────────────────────────
function DonutChart({ categories, total }) {
  const [hovered, setHovered] = useState(null);
  const R = 70, cx = 90, cy = 90, stroke = 28;
  const circumference = 2 * Math.PI * R;
  let offset = 0;

  const slices = categories.map((c) => {
    const dash = (c.pct / 100) * circumference;
    const gap = circumference - dash;
    const slice = { ...c, dash, gap, offset };
    offset += dash;
    return slice;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
      <div style={{ position: "relative", flexShrink: 0 }}>
        <svg width={180} height={180} viewBox="0 0 180 180">
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={stroke} />
          {slices.map((s, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={hovered === i ? stroke + 4 : stroke}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${cx} ${cy})`}
              style={{ transition: "stroke-width 0.2s, opacity 0.2s", opacity: hovered !== null && hovered !== i ? 0.4 : 1, cursor: "pointer" }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
          <text x={cx} y={cy - 10} textAnchor="middle" fill="var(--text-faint)" fontSize="10" fontWeight="600">Total</text>
          <text x={cx} y={cy + 6} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="800">
            {formatCurrency(total).replace("Rp ", "Rp")}
          </text>
        </svg>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, minWidth: 140 }}>
        {categories.slice(0, 6).map((c, i) => (
          <div
            key={i}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "6px 10px", borderRadius: 10,
              background: hovered === i ? `${c.color}15` : "transparent",
              transition: "background 0.2s", cursor: "pointer",
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div style={{ width: 10, height: 10, borderRadius: 3, background: c.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, flex: 1, color: "var(--text-secondary)" }}>{c.category}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: c.color }}>{c.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, iconColor, label, value, sub, subUp, subColor, accent }) {
  return (
    <div style={{
      borderRadius: 20, padding: "20px 22px",
      background: "var(--bg-card)",
      border: `1px solid ${accent || "var(--border-1)"}`,
      display: "flex", flexDirection: "column", gap: 8,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: -24, right: -24, width: 90, height: 90, borderRadius: "50%", background: `radial-gradient(circle, ${iconColor}25 0%, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: `${iconColor}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={16} color={iconColor} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>{value}</div>
      {sub && (
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {subUp !== undefined && (subUp
            ? <TrendingUp size={12} color={subColor || "#34d399"} />
            : <TrendingDown size={12} color={subColor || "#f43f5e"} />
          )}
          <span style={{ fontSize: 11, fontWeight: 600, color: subColor || "var(--text-faint)" }}>{sub}</span>
        </div>
      )}
    </div>
  );
}

// ── AI Score Gauge ────────────────────────────────────────────────────────────
function ScoreGauge({ score, spendRatio, weeklyBudget }) {
  const getColor = (s) => s >= 80 ? "#34d399" : s >= 60 ? "#fbbf24" : "#f43f5e";
  const getLabel = (s) => s >= 80 ? "Aman 🟢" : s >= 60 ? "Waspada 🟡" : "Kritis 🔴";
  const color = getColor(score);
  const R = 28, circ = 2 * Math.PI * R;
  const dash = (score / 100) * circ;

  return (
    <div style={{ borderRadius: 20, padding: "20px 22px", background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", gap: 8, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -24, right: -24, width: 90, height: 90, borderRadius: "50%", background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Zap size={16} color={color} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.04em", textTransform: "uppercase" }}>Skor Hemat AI</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <svg width={68} height={68} viewBox="0 0 68 68">
          <circle cx={34} cy={34} r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
          <circle
            cx={34} cy={34} r={R}
            fill="none"
            stroke={color}
            strokeWidth={7}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeLinecap="round"
            transform="rotate(-90 34 34)"
            style={{ filter: `drop-shadow(0 0 6px ${color}90)`, transition: "stroke-dasharray 0.6s ease" }}
          />
          <text x={34} y={38} textAnchor="middle" fill={color} fontSize="13" fontWeight="900">{score}</text>
        </svg>
        <div>
          <div style={{ fontSize: 20, fontWeight: 900, color: "var(--text-primary)" }}>{score}/100</div>
          <div style={{ fontSize: 12, fontWeight: 700, color }}>{getLabel(score)}</div>
          {spendRatio !== undefined && (
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text-faint)", marginTop: 2 }}>
              {spendRatio}% dari budget
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Week Navigator ────────────────────────────────────────────────────────────
function WeekNavigator({ weekOffset, onPrev, onNext, weekStart, weekEnd }) {
  const isCurrentWeek = weekOffset === 0;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      background: "var(--bg-card)",
      border: "1px solid var(--border-1)",
      borderRadius: 14, padding: "8px 14px",
      flexShrink: 0,
    }}>
      <button
        onClick={onPrev}
        style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--text-faint)", display: "flex", alignItems: "center", padding: 2, borderRadius: 6, transition: "color 0.2s" }}
        className="hover:text-purple-400"
        title="Minggu sebelumnya"
      >
        <ChevronLeft size={16} />
      </button>
      <div style={{ textAlign: "center", minWidth: 160 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: "var(--text-primary)" }}>
          {weekStart && weekEnd ? `${formatDate(weekStart)} – ${formatDate(weekEnd)}` : "Memuat…"}
        </div>
        <div style={{ fontSize: 10, fontWeight: 600, color: isCurrentWeek ? "var(--purple-400)" : "var(--text-faint)", marginTop: 1 }}>
          {isCurrentWeek ? "Minggu Ini" : weekOffset === -1 ? "Minggu Lalu" : `${Math.abs(weekOffset)} minggu lalu`}
        </div>
      </div>
      <button
        onClick={onNext}
        disabled={isCurrentWeek}
        style={{
          background: "transparent", border: "none",
          cursor: isCurrentWeek ? "not-allowed" : "pointer",
          color: isCurrentWeek ? "var(--text-faint)" : "var(--text-faint)",
          opacity: isCurrentWeek ? 0.4 : 1,
          display: "flex", alignItems: "center", padding: 2, borderRadius: 6, transition: "color 0.2s",
        }}
        className={isCurrentWeek ? "" : "hover:text-purple-400"}
        title="Minggu berikutnya"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const { lang } = useLangStore();
  const { model: activeModel } = useModelStore();
  const t = translations[lang] || translations.EN;

  // Week navigation (0 = current week, -1 = last week, etc.)
  const [weekOffset, setWeekOffset] = useState(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const dataRef = useRef(null);

  const [aiInsight, setAiInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);

  // Fetch analytics for the current weekOffset
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setAiInsight("");

    async function fetchData() {
      try {
        const res = await fetch(`/api/economy/analytics?weekOffset=${weekOffset}`);
        if (res.ok && !cancelled) {
          const json = await res.json();
          setData(json);
          dataRef.current = json;
          // ✅ Do NOT auto-trigger AI insight — user must press button
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, [weekOffset]);

  // Fetch AI insight when triggered
  const fetchInsight = useCallback(async (analyticsData) => {
    if (!analyticsData) return;
    setInsightLoading(true);
    setAiInsight("");
    try {
      const top = analyticsData.categoryBreakdown?.[0];
      const prompt = `Data pengeluaran minggu ${analyticsData.weekStart ? formatDate(analyticsData.weekStart) : ""} – ${analyticsData.weekEnd ? formatDate(analyticsData.weekEnd) : ""}: total Rp ${analyticsData.weeklyTotal?.toLocaleString("id-ID")}, kategori terbesar: ${top?.category || "N/A"} (${top?.pct || 0}%), skor hemat: ${analyticsData.aiScore}/100. Berikan insight singkat.`;
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          type: "financial_insight",
          modelId: activeModel || "gemini-2.5-flash",
        }),
      });
      const json = await res.json();
      if (res.ok && json.result) setAiInsight(json.result);
    } catch (_) { }
    finally { setInsightLoading(false); }
  }, [activeModel]);

  const handleAnalyze = useCallback(() => {
    const current = dataRef.current;
    if (!current) return;
    fetchInsight(current);
  }, [fetchInsight]);

  const weekChange = data
    ? data.prevWeekTotal > 0
      ? Math.round(((data.weeklyTotal - data.prevWeekTotal) / data.prevWeekTotal) * 100)
      : null
    : null;

  return (
    <div className="page-shell">
      <Topbar title={t.analyticsTitle} subtitle={t.analyticsSub} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* ── Header Banner ── */}
          <div className="animate-pop-out" style={{ borderRadius: 20, padding: 24, background: "linear-gradient(135deg,rgba(59,130,246,0.15) 0%,rgba(59,130,246,0.05) 100%)", border: "1px solid rgba(59,130,246,0.22)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -40, right: -20, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(59,130,246,0.2) 0%,transparent 70%)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative", flexWrap: "wrap" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--grad-blue)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(59,130,246,0.4)", flexShrink: 0 }}>
                <BarChart3 size={20} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <h2 className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>{t.financialReport}</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.weeklyVisual}</p>
              </div>

              {/* Week navigator */}
              <WeekNavigator
                weekOffset={weekOffset}
                onPrev={() => setWeekOffset((w) => w - 1)}
                onNext={() => setWeekOffset((w) => Math.min(w + 1, 0))}
                weekStart={data?.weekStart}
                weekEnd={data?.weekEnd}
              />

              <Link
                href="/economy/reports"
                style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--grad-blue)", padding: "10px 20px", borderRadius: "12px", color: "#fff", fontSize: "13px", fontWeight: 800, textDecoration: "none", boxShadow: "0 10px 20px rgba(59,130,246,0.2)", transition: "all 0.2s" }}
                className="hover:scale-105 active:scale-95"
              >
                <FileDown size={16} /> {t.downloadReport}
              </Link>
            </div>
          </div>

          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 300 }}>
              <Loader2 size={32} className="animate-spin" style={{ color: "var(--text-muted)" }} />
            </div>
          ) : (
            <>
              {/* ── Stat Cards ── */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }} className="stagger">
                <StatCard
                  icon={Activity}
                  iconColor="#8b5cf6"
                  label="Pengeluaran Minggu Ini"
                  value={formatCurrency(data?.weeklyTotal || 0)}
                  sub={weekChange !== null ? `${weekChange > 0 ? "+" : ""}${weekChange}% vs. minggu lalu` : "Belum ada data minggu lalu"}
                  subUp={weekChange !== null ? weekChange < 0 : undefined}
                  subColor={weekChange !== null ? (weekChange < 0 ? "#34d399" : "#f43f5e") : undefined}
                  accent="rgba(139,92,246,0.2)"
                />
                <StatCard
                  icon={Wallet}
                  iconColor="#34d399"
                  label="Sisa Saldo (Wallet)"
                  value={formatCurrency(data?.balance || 0)}
                  sub="Saldo saat ini"
                  accent="rgba(52,211,153,0.15)"
                />
                <ScoreGauge
                  score={data?.aiScore ?? 0}
                  spendRatio={data?.spendRatio}
                  weeklyBudget={data?.weeklyBudget}
                />
              </div>

              {/* ── Charts Row ── */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                {/* Weekly Trend */}
                <div className="animate-pop-out" style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", padding: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Activity size={16} style={{ color: "#8b5cf6" }} />
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{t.weeklyTrend}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-faint)" }}>
                      {data?.weekStart ? formatDate(data.weekStart) : ""} – {data?.weekEnd ? formatDate(data.weekEnd) : ""}
                    </span>
                  </div>

                  <AreaChart data={data?.weeklySpending || []} />

                  {/* X-axis labels */}
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                    {data?.weeklySpending?.map((d, i) => (
                      <span key={i} style={{
                        fontSize: 11, textAlign: "center", flex: 1,
                        color: i === (data.weeklySpending.length - 1) && weekOffset === 0 ? "var(--purple-400)" : "var(--text-faint)",
                        fontWeight: i === (data.weeklySpending.length - 1) && weekOffset === 0 ? 700 : 400,
                      }}>{d.day}</span>
                    ))}
                  </div>
                </div>

                {/* Category Distribution – Donut */}
                <div className="animate-pop-out" style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", padding: 24 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <PieChart size={16} style={{ color: "#34d399" }} />
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{t.categoryDistribution}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-faint)" }}>
                      {data?.weekStart ? formatDate(data.weekStart) : ""} – {data?.weekEnd ? formatDate(data.weekEnd) : ""}
                    </span>
                  </div>

                  {data?.categoryBreakdown?.length > 0 ? (
                    <DonutChart categories={data.categoryBreakdown} total={data.weeklyTotal || 0} />
                  ) : (
                    <div style={{ fontSize: 13, color: "var(--text-faint)", textAlign: "center", marginTop: 40 }}>
                      {t.noExpenses}
                    </div>
                  )}
                </div>
              </div>

              {/* ── AI Financial Insights ── */}
              <div className="animate-pop-out" style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid rgba(251,191,36,0.2)", padding: 24, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: -40, right: -20, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle, rgba(251,191,36,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

                {/* Header row */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(251,191,36,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Lightbulb size={16} color="#fbbf24" />
                    </div>
                    <div>
                      <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>💡 AI Financial Insights</span>
                      <p style={{ fontSize: 11, color: "var(--text-faint)", margin: 0, marginTop: 1 }}>Analisis pengeluaran mingguan oleh AI</p>
                    </div>
                  </div>
                  {/* Refresh button — only visible when an insight already exists */}
                  {aiInsight && !insightLoading && (
                    <button
                      onClick={handleAnalyze}
                      disabled={insightLoading}
                      style={{ background: "transparent", border: "1px solid rgba(251,191,36,0.3)", borderRadius: 8, cursor: "pointer", color: "#fbbf24", display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, padding: "5px 10px", transition: "all 0.2s" }}
                    >
                      <RefreshCw size={11} /> Refresh
                    </button>
                  )}
                </div>

                {/* Body */}
                {insightLoading ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-faint)", padding: "12px 0" }}>
                    <Loader2 size={16} className="animate-spin" style={{ color: "#fbbf24" }} />
                    <span style={{ fontSize: 13, fontWeight: 500 }}>Menganalisa pengeluaran minggu ini…</span>
                  </div>
                ) : aiInsight ? (
                  <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-secondary)", margin: 0 }}>
                    <span style={{ fontWeight: 800, color: "#fbbf24" }}>Insight: </span>
                    {aiInsight}
                  </p>
                ) : (
                  /* Empty state — show Analisis button */
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "20px 0" }}>
                    <p style={{ fontSize: 13, color: "var(--text-faint)", textAlign: "center", margin: 0 }}>
                      Tekan tombol di bawah untuk mendapatkan analisis keuangan minggu ini dari AI.
                    </p>
                    <button
                      onClick={handleAnalyze}
                      disabled={!data || (data.weeklyTotal === 0 && data.categoryBreakdown?.length === 0)}
                      style={{
                        display: "flex", alignItems: "center", gap: 8,
                        background: "linear-gradient(135deg, #f59e0b, #fbbf24)",
                        border: "none", borderRadius: 12, cursor: "pointer",
                        color: "#1a1000", fontSize: 13, fontWeight: 800,
                        padding: "11px 22px",
                        boxShadow: "0 6px 20px rgba(251,191,36,0.35)",
                        transition: "all 0.2s",
                        opacity: (!data || (data.weeklyTotal === 0 && data.categoryBreakdown?.length === 0)) ? 0.5 : 1,
                      }}
                      className="hover:scale-105 active:scale-95"
                    >
                      <Zap size={14} /> Analisis Sekarang
                    </button>
                    {data?.weeklyTotal === 0 && (
                      <p style={{ fontSize: 11, color: "var(--text-faint)", margin: 0 }}>
                        Belum ada pengeluaran minggu ini.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
