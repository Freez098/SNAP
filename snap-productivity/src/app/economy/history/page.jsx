"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/shared/Topbar";
import {
  History, Trash2, Loader2, ArrowLeft, Calendar,
  TrendingDown, Search, RefreshCw, Clock, Zap, X
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

/* ── Helpers ── */
function toLocalDateStr(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function todayLocalStr() {
  return toLocalDateStr(new Date());
}

function isToday(dateStr) {
  return toLocalDateStr(dateStr) === todayLocalStr();
}

function groupByDay(expenses, lang = "EN") {
  const groups = {};
  const locale = lang === "EN" ? "en-US" : (lang === "ZH" ? "zh-CN" : "id-ID");
  expenses.forEach(e => {
    const key = toLocalDateStr(e.date);
    const label = new Date(e.date).toLocaleDateString(locale, {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    if (!groups[key]) groups[key] = { key, label, items: [], total: 0 };
    groups[key].items.push(e);
    groups[key].total += e.amount;
  });
  return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
}

function groupByMonth(expenses, lang = "EN") {
  const groups = {};
  const locale = lang === "EN" ? "en-US" : (lang === "ZH" ? "zh-CN" : "id-ID");
  expenses.forEach(e => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString(locale, { month: "long", year: "numeric" });
    if (!groups[key]) groups[key] = { key, label, items: [], total: 0 };
    groups[key].items.push(e);
    groups[key].total += e.amount;
  });
  return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
}

function groupByYear(expenses) {
  const groups = {};
  expenses.forEach(e => {
    const key = new Date(e.date).getFullYear().toString();
    if (!groups[key]) groups[key] = { key, label: key, items: [], total: 0 };
    groups[key].items.push(e);
    groups[key].total += e.amount;
  });
  return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
}

function filterToday(expenses) {
  const today = todayLocalStr();
  return expenses.filter(e => toLocalDateStr(e.date) === today);
}

/* ── Live Clock ── */
function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} WIB
    </span>
  );
}

/* ── Main Page ── */
export default function HistoryPage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const [expenses, setExpenses]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode]     = useState("today");
  const [search, setSearch]         = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const intervalRef = useRef(null);

  const VIEW_MODES = [
    { id: "today",  label: t.today, icon: "⚡" },
    { id: "day",    label: t.daily,   icon: "📅" },
    { id: "month",  label: t.monthly,  icon: "🗓️" },
    { id: "year",   label: t.yearly,   icon: "📆" },
  ];

  /* ── Fetch ── */
  async function fetchExpenses(silent = false) {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/economy/expenses");
      if (res.ok) {
        const json = await res.json();
        setExpenses(json.expenses || []);
        setLastUpdated(new Date());
      }
    } catch (err) { console.error(err); }
    finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  /* ── Auto-refresh every 15s ── */
  useEffect(() => {
    fetchExpenses(false);
    intervalRef.current = setInterval(() => fetchExpenses(true), 15000);
    const handleFocus = () => fetchExpenses(true);
    window.addEventListener("focus", handleFocus);
    return () => {
      clearInterval(intervalRef.current);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  /* ── Delete ── */
  async function handleDelete(id) {
    setDeletingId(id);
    try {
      const res = await fetch("/api/economy/expenses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setExpenses(prev => prev.filter(e => e.id !== id));
        setLastUpdated(new Date());
      }
    } catch (err) { console.error(err); }
    finally { setDeletingId(null); }
  }

  /* ── Filter & Group ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    const base = q
      ? expenses.filter(e =>
          e.description?.toLowerCase().includes(q) ||
          e.category?.toLowerCase().includes(q)
        )
      : expenses;

    if (viewMode === "today") return filterToday(base);
    return base;
  }, [expenses, search, viewMode]);

  const grouped = useMemo(() => {
    if (viewMode === "today") return groupByDay(filtered, lang);
    if (viewMode === "day")   return groupByDay(filtered, lang);
    if (viewMode === "month") return groupByMonth(filtered, lang);
    return groupByYear(filtered);
  }, [filtered, viewMode, lang]);

  const totalAll   = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const todayTotal = useMemo(() => filterToday(expenses).reduce((s, e) => s + e.amount, 0), [expenses]);
  const todayCount = useMemo(() => filterToday(expenses).length, [expenses]);

  /* ── Today date label ── */
  const todayLabel = new Date().toLocaleDateString(lang === "EN" ? "en-US" : (lang === "ZH" ? "zh-CN" : "id-ID"), {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });

  return (
    <div className="page-shell">
      <Topbar title={t.historyTitle} subtitle={t.historySubtitle} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* ── Header ── */}
          <div className="animate-pop-out" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                {t.historyTitle}
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                {filtered.length} {t.allTransactions} ·{" "}
                <strong style={{ color: "#fb7185" }}>{formatCurrency(totalAll)}</strong>
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* Live clock */}
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 14px", borderRadius: 99,
                background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)",
                fontSize: 12, color: "var(--purple-400)", fontWeight: 700
              }}>
                <Clock size={12} />
                <LiveClock />
              </div>

              {/* Manual refresh */}
              <button
                onClick={() => fetchExpenses(true)}
                disabled={refreshing}
                title="Refresh data"
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 14px", borderRadius: 99,
                  background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)",
                  color: refreshing ? "var(--purple-400)" : "var(--text-muted)",
                  fontSize: 12, fontWeight: 700, cursor: "pointer"
                }}
              >
                <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
                {refreshing ? (lang === "ZH" ? "加载中..." : "Memuat...") : t.refresh}
              </button>

              {/* Kembali */}
              <button
                onClick={() => router.back()}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 99,
                  background: "rgba(255,255,255,0.06)", border: "1px solid var(--border-1)",
                  color: "var(--text-muted)", fontSize: 13, fontWeight: 600, cursor: "pointer"
                }}
              >
                <ArrowLeft size={14} /> {t.back}
              </button>
            </div>
          </div>

          {/* ── Today Summary Card ── */}
          <div className="animate-pop-out" style={{
            padding: "20px 24px", borderRadius: 20,
            background: "linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(59,130,246,0.08) 100%)",
            border: "1px solid rgba(139,92,246,0.25)",
            display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: "rgba(139,92,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Zap size={18} style={{ color: "var(--purple-400)" }} />
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 800, color: "var(--purple-400)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Live · {t.today}
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>{todayLabel}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 32 }}>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "TRANSACTIONS" : (lang === "ZH" ? "交易笔数" : "TRANSAKSI")}</p>
                <p style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>{todayCount}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 600 }}>{lang === "EN" ? "TODAY'S TOTAL" : (lang === "ZH" ? "今日总计" : "TOTAL HARI INI")}</p>
                <p style={{ fontSize: 22, fontWeight: 900, color: "#fb7185" }}>
                  {todayCount === 0 ? "Rp 0" : `- ${formatCurrency(todayTotal)}`}
                </p>
              </div>
            </div>
          </div>

          {/* ── Search ── */}
          <div className="animate-pop-out" style={{ position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-faint)", pointerEvents: "none" }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={lang === "EN" ? "Search transaction or category..." : (lang === "ZH" ? "搜索交易或类别..." : "Cari transaksi atau kategori...")}
              style={{
                width: "100%", background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--border-1)", borderRadius: 14,
                padding: "12px 14px 12px 40px", color: "#fff", outline: "none", fontSize: 14
              }}
            />
          </div>

          {/* ── View Tabs ── */}
          <div className="animate-pop-out" style={{
            display: "flex", gap: 8,
            background: "rgba(255,255,255,0.03)", borderRadius: 14, padding: 6, border: "1px solid var(--border-1)"
          }}>
            {VIEW_MODES.map(vm => (
              <button
                key={vm.id}
                onClick={() => setViewMode(vm.id)}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 700,
                  cursor: "pointer", border: "none",
                  background: viewMode === vm.id
                    ? (vm.id === "today" ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "var(--grad-purple)")
                    : "transparent",
                  color: viewMode === vm.id ? "#fff" : "var(--text-muted)",
                  transition: "all 0.2s",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  boxShadow: viewMode === vm.id && vm.id === "today" ? "0 0 20px rgba(124,58,237,0.4)" : "none"
                }}
              >
                <span>{vm.icon}</span> {vm.label}
                {vm.id === "today" && todayCount > 0 && (
                  <span style={{
                    background: viewMode === "today" ? "rgba(255,255,255,0.25)" : "rgba(139,92,246,0.4)",
                    borderRadius: 99, padding: "1px 7px", fontSize: 10, fontWeight: 900, color: "#fff"
                  }}>{todayCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* ── Last updated indicator ── */}
          {lastUpdated && (
            <p style={{ fontSize: 11, color: "var(--text-faint)", textAlign: "right", marginTop: -8 }}>
              {t.lastUpdated}: {lastUpdated.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} WIB · {t.autoRefresh}
            </p>
          )}

          {/* ── Content ── */}
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
              <Loader2 size={36} className="animate-spin" style={{ color: "var(--purple-400)" }} />
            </div>
          ) : grouped.length === 0 ? (
            <div className="animate-pop-out" style={{
              textAlign: "center", padding: "80px 40px",
              background: "rgba(255,255,255,0.02)", borderRadius: 32, border: "1px dashed var(--border-1)"
            }}>
              <History size={48} style={{ opacity: 0.15, marginBottom: 16 }} />
              <p style={{ color: "var(--text-faint)", fontWeight: 700, marginBottom: 8 }}>
                {viewMode === "today"
                  ? (lang === "EN" ? "No transactions today." : (lang === "ZH" ? "今日暂无交易记录。" : "Belum ada transaksi hari ini."))
                  : search
                    ? (lang === "EN" ? "No matching transactions." : (lang === "ZH" ? "没有找到匹配的交易记录。" : "Tidak ada transaksi yang cocok."))
                    : t.noTransactionsYet}
              </p>
              {viewMode === "today" && (
                <p style={{ fontSize: 12, color: "var(--text-faint)", marginTop: 4 }}>
                  {t.addViaWallet}
                </p>
              )}
            </div>
          ) : (
            <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {grouped.map((group, gi) => {
                const isGroupToday = group.key === todayLocalStr();
                return (
                  <div key={gi} className="animate-pop-out">
                    {/* Group Header */}
                    <div style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      marginBottom: 12, padding: "0 4px"
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Calendar size={14} style={{ color: isGroupToday ? "#a78bfa" : "var(--purple-400)" }} />
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{group.label}</span>
                        {isGroupToday && (
                          <span style={{
                            padding: "2px 8px", borderRadius: 99, fontSize: 10, fontWeight: 900,
                            background: "rgba(139,92,246,0.25)", color: "#a78bfa",
                            border: "1px solid rgba(139,92,246,0.4)",
                            display: "flex", alignItems: "center", gap: 4
                          }}>
                            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#a78bfa", display: "inline-block", animation: "pulse 2s infinite" }} />
                            {t.live}
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <TrendingDown size={13} style={{ color: "#fb7185" }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#fb7185" }}>
                          - {formatCurrency(group.total)}
                        </span>
                      </div>
                    </div>

                    {/* Transactions */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {group.items.map(exp => {
                        const isReceipt = exp.description.includes(" || ");
                        const descParts = exp.description.split(" || ");
                        const title = descParts[0];
                        const details = descParts[1];

                        return (
                          <div
                            key={exp.id}
                            className="glass-card"
                            onClick={() => {
                              if (isReceipt) {
                                setSelectedReceipt({
                                  merchant: title,
                                  date: new Date(exp.date).toLocaleDateString() + " " + new Date(exp.date).toLocaleTimeString(),
                                  amount: exp.amount,
                                  items: details.split(", ").map(det => {
                                    const match = det.match(/(\d+)x\s+(.+?)\s*\((.+?)\)/);
                                    if (match) {
                                      return { qty: match[1], name: match[2], price: match[3] };
                                    }
                                    return { qty: "", name: det, price: "" };
                                  })
                                });
                              }
                            }}
                            style={{
                              display: "flex", alignItems: "center", gap: 14,
                              padding: "14px 16px", borderRadius: 16,
                              background: isToday(exp.date) ? "rgba(139,92,246,0.06)" : "var(--bg-card)",
                              border: isToday(exp.date)
                                ? "1px solid rgba(139,92,246,0.2)"
                                : "1px solid var(--border-1)",
                              transition: "border-color 0.2s",
                              cursor: isReceipt ? "pointer" : "default"
                            }}
                          >
                            {/* Emoji icon */}
                            <div style={{
                              width: 44, height: 44, borderRadius: 13,
                              background: "rgba(255,255,255,0.05)",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 22, flexShrink: 0
                            }}>
                              {exp.emoji || "💸"}
                            </div>

                            {/* Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <p style={{
                                  fontSize: 14, fontWeight: 700, color: "#fff",
                                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                                }}>
                                  {title}
                                </p>
                                {isReceipt && (
                                  <span style={{ fontSize: "8.5px", background: "rgba(16,185,129,0.15)", color: "var(--emerald-400)", padding: "1.5px 5px", borderRadius: "5px", fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 3 }}>
                                    📄 {lang === "ID" ? "Struk" : "Receipt"}
                                  </span>
                                )}
                              </div>
                              <p style={{
                                fontSize: 11, color: "var(--text-faint)", marginTop: 3,
                                display: "flex", alignItems: "center", gap: 6,
                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                              }}>
                                <span style={{
                                  padding: "1px 8px",
                                  background: "rgba(139,92,246,0.15)", color: "var(--purple-400)",
                                  borderRadius: 99, fontWeight: 700
                                }}>
                                  {exp.category}
                                </span>
                                {isReceipt ? details : new Date(exp.date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"}
                                {isToday(exp.date) && (
                                  <span style={{
                                    padding: "1px 6px", borderRadius: 99, fontSize: 9, fontWeight: 900,
                                    background: "rgba(139,92,246,0.2)", color: "#a78bfa"
                                  }}>
                                    {t.today.toUpperCase()}
                                  </span>
                                )}
                              </p>
                            </div>

                            {/* Amount & delete */}
                            <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                              <span style={{
                                fontSize: 15, fontWeight: 800,
                                color: exp.amount === 0 ? "var(--text-faint)" : "#fb7185"
                              }}>
                                {exp.amount === 0 ? "—" : `- ${formatCurrency(exp.amount)}`}
                              </span>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDelete(exp.id); }}
                                disabled={deletingId === exp.id}
                                style={{
                                  background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)",
                                  borderRadius: 8, padding: 7, cursor: "pointer", color: "#fb7185", display: "flex", zIndex: 10
                                }}
                              >
                                {deletingId === exp.id
                                  ? <Loader2 size={13} className="animate-spin" />
                                  : <Trash2 size={13} />
                                }
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
      {/* Receipt Details Modal */}
      {selectedReceipt && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }} onClick={() => setSelectedReceipt(null)}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: "400px", background: "#f8fafc", borderRadius: "28px", padding: "28px", color: "#0f172a", position: "relative", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedReceipt(null)} style={{ position: "absolute", top: 20, right: 20, border: "none", background: "transparent", cursor: "pointer", color: "#64748b" }}><X size={20} /></button>
            <div style={{ position: "absolute", top: -8, left: 16, right: 16, height: 16, background: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.05) 10px, rgba(0,0,0,0.05) 20px)", borderRadius: "10px 10px 0 0" }} />
            
            <div style={{ textAlign: "center", borderBottom: "2px dashed #cbd5e1", paddingBottom: 16, marginBottom: 16, marginTop: 10 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.05em" }}>{selectedReceipt.merchant}</h3>
              <p style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace", marginTop: 4 }}>{selectedReceipt.date}</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, fontFamily: "monospace", fontSize: 13 }}>
              {selectedReceipt.items?.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{item.qty ? `${item.qty}x ` : ""}{item.name}</span>
                  <span>{item.price}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "2px dashed #cbd5e1", paddingTop: 16, display: "flex", flexDirection: "column", gap: 8, fontFamily: "monospace", fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, marginTop: 8 }}>
                <span>TOTAL</span><span>{formatCurrency(selectedReceipt.amount)}</span>
              </div>
            </div>
            
            <button onClick={() => setSelectedReceipt(null)} className="snap-btn" style={{ width: "100%", justifyContent: "center", background: "#0f172a", color: "#fff", marginTop: 24, borderRadius: "12px", border: "none", padding: "12px" }}>
              {lang === "ID" ? "Tutup" : "Close"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
