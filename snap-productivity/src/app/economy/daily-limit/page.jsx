"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/shared/Topbar";
import { AlertTriangle, CheckCircle2, Edit2, X, Bell, Save, Loader2, History, ChevronRight, Trash2 } from "lucide-react";
import { useNotificationStore } from "@/store/notification-store";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function DailyLimitPage() {
  const router = useRouter();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const locale = lang === "ZH" ? "zh-CN" : (lang === "ID" ? "id-ID" : "en-US");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [deletingId, setDeletingId] = useState(null);
  
  // Edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [newLimit, setNewLimit] = useState("");
  const [saving, setSaving] = useState(false);

  // Notification store
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    fetchData();
    fetchExpenses();
  }, []);

  async function fetchData() {
    try {
      const res = await fetch("/api/economy/analytics");
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setNewLimit(json.dailyLimit.toString());
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function fetchExpenses() {
    try {
      const res = await fetch("/api/economy/expenses");
      if (res.ok) {
        const json = await res.json();
        setExpenses(json.expenses || []);
      }
    } catch (err) { console.error(err); }
  }

  async function handleDeleteExpense(id, amount) {
    setDeletingId(id);
    try {
      const res = await fetch("/api/economy/expenses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setExpenses(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) { console.error(err); }
    finally { setDeletingId(null); }
  }

  async function handleSaveLimit() {
    if (!newLimit || isNaN(newLimit) || Number(newLimit) < 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyLimit: Number(newLimit) })
      });
      if (res.ok) {
        setData({ ...data, dailyLimit: Number(newLimit) });
        setIsEditing(false);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <Topbar title={t.dailyLimitTitle} subtitle={t.dailyLimitPageSub} />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
          <Loader2 className="animate-spin text-emerald-400" size={32} />
        </div>
      </div>
    );
  }

  // Hitung pengeluaran HARI INI
  const todaySpent = data?.weeklySpending?.length > 0 ? data.weeklySpending[data.weeklySpending.length - 1].amount : 0;
  const safeLimit = data?.dailyLimit || 50000;
  const isOver = todaySpent > safeLimit;
  const isWarning = todaySpent >= safeLimit * 0.8 && !isOver; // 80% warning
  const pct = Math.min((todaySpent / safeLimit) * 100, 100);

  let statusColor = "var(--emerald-400)";
  let statusBg = "rgba(16,185,129,0.1)";
  let gradColor = "var(--grad-emerald)";
  let statusText = t.onTrack;
  let Icon = CheckCircle2;

  if (isOver) {
    statusColor = "var(--rose-400)";
    statusBg = "rgba(244,63,94,0.1)";
    gradColor = "var(--grad-rose)";
    statusText = t.overBudget;
    Icon = AlertTriangle;
  } else if (isWarning) {
    statusColor = "var(--amber-400)";
    statusBg = "rgba(245,158,11,0.1)";
    gradColor = "var(--grad-amber)";
    statusText = t.almostLimit;
    Icon = AlertTriangle;
  }

  return (
    <div className="page-shell" style={{ position: "relative" }}>
      {/* Ambient Background Glow */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: "100%",
        background: `radial-gradient(circle at top center, ${statusColor}15 0%, transparent 60%)`,
        pointerEvents: "none", zIndex: 0,
        transition: "background 1s ease-in-out"
      }} />

      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
        <Topbar title={t.dailyLimitTitle} subtitle={t.dailyLimitPageSub} />
        <div className="page-scroll">
          <div className="page-container page-stack relative">

          {/* Notifikasi Reminder lokal dihapus karena sudah global di layout.jsx */}

          <div style={{ textAlign: "center", padding: "40px 20px 20px" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 99, background: statusBg, color: statusColor, marginBottom: 16 }}>
              <Icon size={14} />
              <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{statusText}</span>
            </div>
            <h2 className="font-display" style={{ fontSize: 48, fontWeight: 800, color: statusColor, lineHeight: 1 }}>
              {formatCurrency(todaySpent)}
              <span style={{ fontSize: 16, color: "var(--text-faint)", fontWeight: 500 }}> / {t.todaySpent}</span>
            </h2>
            <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 12 }}>{t.todaySpentDesc}</p>
          </div>

          <div style={{ maxWidth: 600, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="glass-card" style={{ padding: 24, background: "var(--bg-card)", border: "1px solid var(--border-1)", borderRadius: 20 }}>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{t.safeLimit}</span>
                
                {isEditing ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ position: "relative" }}>
                      <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: 14 }}>Rp</span>
                      <input 
                        type="number" 
                        value={newLimit}
                        onChange={(e) => setNewLimit(e.target.value)}
                        style={{ background: "rgba(0,0,0,0.2)", border: "1px solid var(--border-1)", borderRadius: 8, padding: "6px 10px 6px 32px", color: "#fff", fontSize: 14, width: 120, outline: "none" }}
                        autoFocus
                      />
                    </div>
                    <button onClick={handleSaveLimit} disabled={saving} style={{ padding: "6px 12px", background: "var(--emerald-500)", color: "#fff", borderRadius: 8, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                      {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} {t.saveBtn}
                    </button>
                    <button onClick={() => { setIsEditing(false); setNewLimit(safeLimit.toString()); }} style={{ padding: "6px", color: "var(--text-muted)" }}>
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 16, fontWeight: 700 }}>{formatCurrency(safeLimit)} {t.perDay}</span>
                    <button onClick={() => setIsEditing(true)} style={{ color: "var(--text-muted)", padding: 4, borderRadius: 6, background: "rgba(255,255,255,0.05)" }} className="hover:text-white">
                      <Edit2 size={12} />
                    </button>
                  </div>
                )}
              </div>

              <div className="progress-bar" style={{ height: 10, marginBottom: 20, background: "rgba(255,255,255,0.05)" }}>
                <div className="progress-fill" style={{ width: `${pct}%`, background: gradColor, boxShadow: `0 0 10px ${statusColor}50` }} />
              </div>
              
              <div style={{ padding: 16, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)" }}>
                <p style={{ fontSize: 13, color: "var(--text-primary)", lineHeight: 1.6 }}>
                  {isOver 
                    ? t.limitOverMsg
                    : isWarning
                    ? t.limitWarningMsg
                    : t.limitSafeMsg
                  }
                </p>
              </div>
            </div>

            {/* ── TRANSACTION HISTORY PREVIEW ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <History size={16} style={{ color: "var(--text-muted)" }} />
                <span style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>{t.transactionHistory}</span>
              </div>
              <button
                onClick={() => router.push("/economy/history")}
                style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--purple-400)", background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}
              >
                {t.viewAll} <ChevronRight size={14} />
              </button>
            </div>

            {expenses.length === 0 ? (
              <div style={{ textAlign: "center", padding: "32px 16px", background: "rgba(255,255,255,0.02)", borderRadius: 16, border: "1px dashed var(--border-1)" }}>
                <History size={32} style={{ opacity: 0.15, marginBottom: 8 }} />
                <p style={{ fontSize: 13, color: "var(--text-faint)" }}>{t.noTransactionsShort}</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {expenses.slice(0, 5).map(exp => (
                  <div key={exp.id} className="glass-card" style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 14, background: "var(--bg-card)", border: "1px solid var(--border-1)" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                      {exp.emoji || "💸"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{exp.description}</p>
                      <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2 }}>
                        {exp.category} · {new Date(exp.date).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      <span style={{ fontSize: 14, fontWeight: 800, color: exp.amount === 0 ? "var(--text-faint)" : "#fb7185" }}>
                        {exp.amount === 0 ? "—" : `- ${formatCurrency(exp.amount)}`}
                      </span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id, exp.amount)}
                        disabled={deletingId === exp.id}
                        style={{ background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 8, padding: 6, cursor: "pointer", color: "#fb7185", display: "flex", flexShrink: 0 }}
                      >
                        {deletingId === exp.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      </button>
                    </div>
                  </div>
                ))}

                {expenses.length > 5 && (
                  <button
                    onClick={() => router.push("/economy/history")}
                    style={{ width: "100%", padding: "13px", borderRadius: 14, background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.25)", color: "var(--purple-400)", fontWeight: 800, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                  >
                    <ChevronRight size={16} /> {t.showMore}
                  </button>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  </div>
);
}
