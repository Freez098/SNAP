"use client";
import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { Bell, Plus, ShieldAlert, Trash2, X, Loader2, Zap, RefreshCw, Calendar, Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

const CATEGORY_EMOJI = {
  Streaming: "🎬", Music: "🎵", AI: "🤖", Cloud: "☁️",
  Gaming: "🎮", News: "📰", Fitness: "💪", Other: "💳",
};

function CircularProgress({ pct, size = 40, color }) {
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={4} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={`${(pct/100)*circ} ${circ}`} strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function SubscriptionsPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const locale = lang === "ZH" ? "zh-CN" : (lang === "ID" ? "id-ID" : "en-US");
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [processing, setProcessing] = useState(null); // id of sub being billed
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [form, setForm] = useState({
    name: "", amount: "", category: "Streaming", icon: "🎬", nextBillDate: ""
  });
  const [activeSub, setActiveSub] = useState(null); // Subscription selected for billing confirmation
  const [renewDate, setRenewDate] = useState(""); // User-selected date for next billing

  const fetchSubs = async () => {
    try {
      const res = await fetch("/api/economy/subscriptions");
      if (res.ok) {
        const data = await res.json();
        setSubs(data.subscriptions || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSubs(); }, []);

  const handleBilling = (id) => {
    const sub = subs.find(s => s.id === id);
    if (sub) {
      setActiveSub(sub);
      const defaultNextDate = new Date();
      defaultNextDate.setDate(defaultNextDate.getDate() + 30);
      setRenewDate(defaultNextDate.toISOString().split("T")[0]);
    }
  };

  const handleConfirmRenew = async () => {
    if (!activeSub) return;
    setProcessing(activeSub.id);
    try {
      const res = await fetch("/api/economy/subscriptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activeSub.id, nextBillDate: renewDate }),
      });
      if (res.ok) {
        await fetchSubs();
        setActiveSub(null);
      }
    } catch (err) { console.error(err); }
    finally { setProcessing(null); }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      const res = await fetch("/api/economy/subscriptions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) await fetchSubs();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/economy/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await fetchSubs();
        setShowModal(false);
        setForm({ name: "", amount: "", category: "Streaming", icon: "🎬", nextBillDate: "" });
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleAIEstimate = async () => {
    if (!form.name) {
      alert("Isi Nama Layanan terlebih dahulu!");
      return;
    }
    setEstimating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: form.name, type: "sub_estimator" })
      });
      if (res.ok) {
        const data = await res.json();
        let jsonStr = data.result;
        const match = jsonStr.match(/\{[\s\S]*\}/);
        if (match) {
          jsonStr = match[0];
        }
        const parsed = JSON.parse(jsonStr);
        if (parsed.estimatedPrice) {
          setForm(prev => ({ 
            ...prev, 
            amount: parsed.estimatedPrice.toString(),
            category: parsed.category || prev.category,
            icon: CATEGORY_EMOJI[parsed.category] || prev.icon
          }));
        }
      }
    } catch (err) { console.error("Gagal AI estimasi:", err); }
    finally { setEstimating(false); }
  };

  const totalMonthly = subs.reduce((a, s) => a + parseFloat(s.amount || 0), 0);

  return (
    <div className="page-shell">
      <Topbar title={t.subscriptionsTitle} subtitle={t.subscriptionsSub} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* Header */}
          <div className="animate-pop-out" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>{t.activeSubscriptions}</h2>
              <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                {t.totalMonthlyBill}{" "}
                <strong style={{ color: "var(--purple-400)" }}>{formatCurrency(totalMonthly)}{t.perMonth}</strong>
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 99, background: "var(--grad-purple)", border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", boxShadow: "0 8px 20px rgba(124,58,237,0.3)" }}
            >
              <Plus size={16} /> {t.addSubscription}
            </button>
          </div>

          {/* AI Alert */}
          {totalMonthly > 0 && (
            <div style={{ padding: "14px 18px", borderRadius: 16, background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--grad-rose)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <ShieldAlert size={18} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 700 }}>{t.aiAlert}</p>
                <p style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 2 }}>
                  Total {subs.length} {lang === "ZH" ? `个活跃订阅每月消耗 ${formatCurrency(totalMonthly)}，请检查是否仍在使用！` : (lang === "ID" ? `langganan aktif menguras ${formatCurrency(totalMonthly)} dari dompetmu setiap bulan. Periksa apakah semua masih digunakan!` : `active subscriptions drain ${formatCurrency(totalMonthly)} from your wallet every month. Check if all are still being used!`)}
                </p>
              </div>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
              <Loader2 size={36} className="animate-spin text-purple-500" />
            </div>
          ) : subs.length === 0 ? (
            <div className="animate-pop-out" style={{ padding: "80px 40px", textAlign: "center", background: "rgba(255,255,255,0.02)", borderRadius: 32, border: "1px dashed var(--border-1)" }}>
              <Bell size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
              <p style={{ color: "var(--text-faint)", marginBottom: 20 }}>{t.noSubscriptions}</p>
              <button onClick={() => setShowModal(true)} style={{ padding: "10px 24px", background: "var(--grad-purple)", border: "none", borderRadius: 12, color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                {t.addNow}
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }} className="stagger">
              {subs.map(sub => {
                const billDate = new Date(sub.nextBillDate);
                const now = new Date();
                const daysLeft = Math.ceil((billDate - now) / 86400000);
                const isOverdue = daysLeft <= 0;
                const isDueSoon = daysLeft > 0 && daysLeft <= 3;
                const pct = isOverdue ? 100 : Math.max(0, 100 - (daysLeft / 30 * 100));
                const color = isOverdue ? "#fb7185" : isDueSoon ? "#fbbf24" : "#34d399";

                return (
                  <div key={sub.id} className={`${isOverdue ? "danger-pop-out" : "animate-pop-out"} glass-card`} style={{
                    borderRadius: 20, padding: 22, background: "var(--bg-card)",
                    border: isOverdue ? "1px solid rgba(244,63,94,0.5)" : "1px solid var(--border-1)",
                    position: "relative", overflow: "hidden"
                  }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />

                    {/* Top row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                        {sub.icon || CATEGORY_EMOJI[sub.category] || "💳"}
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {isOverdue && <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "rgba(244,63,94,0.15)", color: "#fb7185" }}>{t.overdue}</span>}
                        {isDueSoon && !isOverdue && <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "rgba(251,191,36,0.15)", color: "#fbbf24" }}>{t.comingSoon}</span>}
                        <button onClick={() => handleDelete(sub.id)} disabled={deleting === sub.id} style={{ background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 8, padding: 6, cursor: "pointer", color: "#fb7185", display: "flex" }}>
                          {deleting === sub.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>

                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{sub.name}</h3>
                    <p style={{ fontSize: 10, color: "var(--text-faint)", marginBottom: 4 }}>{sub.category}</p>
                    <p style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>
                      {formatCurrency(sub.amount)}<span style={{ fontSize: 12, color: "var(--text-faint)", fontWeight: 500 }}>/bln</span>
                    </p>

                    {/* Bottom */}
                    <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <CircularProgress pct={pct} color={color} size={32} />
                        <div>
                          <p style={{ fontSize: 10, color: "var(--text-muted)" }}>{t.nextBilling}</p>
                          <p style={{ fontSize: 12, fontWeight: 700, color }}>
                            {isOverdue ? t.today : `${daysLeft} ${t.daysLeftLabel}`}
                          </p>
                          <p style={{ fontSize: 10, color: "var(--text-faint)" }}>
                            {billDate.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      {/* Manual billing button */}
                      <button
                        onClick={() => handleBilling(sub.id)}
                        disabled={processing === sub.id}
                        style={{ padding: "8px 14px", background: isOverdue ? "var(--grad-rose)" : "rgba(255,255,255,0.05)", border: isOverdue ? "none" : "1px solid var(--border-1)", borderRadius: 10, color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}
                      >
                        {processing === sub.id ? <Loader2 size={12} className="animate-spin" /> : <Zap size={12} />}
                        {isOverdue ? t.pay : t.process}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      {/* ── MODAL ADD SUBSCRIPTION ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: 480, background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: 32, padding: 32, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 28 }}>
              <h3 style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>{t.addSubscriptionModal}</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer" }}><X size={24} /></button>
            </div>

            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.serviceName}</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder={t.serviceNamePlaceholder} style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", fontSize: 14 }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr clamp(64px,15%,80px)", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", display: "block" }}>{t.monthlyFee}</label>
                    <button type="button" onClick={handleAIEstimate} disabled={estimating} style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)", padding: "4px 8px", borderRadius: 8, color: "var(--purple-400)", fontSize: 10, fontWeight: 800, cursor: "pointer", transition: "all 0.2s" }} className="hover:bg-purple-500/20">
                      {estimating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      {t.aiEstimate}
                    </button>
                  </div>
                  <input required type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="186000" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", fontSize: 14 }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.icon}</label>
                  <input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="🎬" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", fontSize: 22, textAlign: "center" }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.categoryLabel}</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value, icon: CATEGORY_EMOJI[e.target.value] || form.icon})}
                    style={{ width: "100%", background: "#1a1a2e", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", colorScheme: "dark", fontSize: 14 }}>
                    {Object.keys(CATEGORY_EMOJI).map(c => <option key={c} value={c} style={{ background: "#1a1a2e", color: "#fff" }}>{CATEGORY_EMOJI[c]} {c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
                    <Calendar size={11} /> {t.billingDate}
                  </label>
                  <input required type="date" value={form.nextBillDate} onChange={e => setForm({...form, nextBillDate: e.target.value})}
                    style={{ width: "100%", background: "#1a1a2e", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", colorScheme: "dark", fontSize: 14 }} />
                </div>
              </div>

              <p style={{ fontSize: 11, color: "var(--text-faint)", background: "rgba(139,92,246,0.06)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(139,92,246,0.15)" }}>
                {t.autoDeductNote}
              </p>

              <button disabled={saving} type="submit" style={{ padding: 16, borderRadius: 16, background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: "pointer", boxShadow: "0 15px 30px rgba(124,58,237,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {saving ? <><Loader2 size={16} className="animate-spin" /> {t.saving}</> : t.addSubscriptionModal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL CONFIRM RENEWAL ── */}
      {activeSub && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: 400, background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: 32, padding: 32, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 20px" }}>
              {activeSub.icon || "💳"}
            </div>
            
            <h3 style={{ fontSize: 22, fontWeight: 900, color: "#fff", marginBottom: 8 }}>{t.renewSubscription}</h3>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.5 }}>
              {t.renewDesc}
            </p>

            <div style={{ textAlign: "left", marginBottom: 24 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.renewUntil}</label>
              <input 
                type="date" 
                value={renewDate} 
                onChange={(e) => setRenewDate(e.target.value)}
                style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", colorScheme: "dark", fontSize: 14 }} 
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button 
                onClick={handleConfirmRenew} 
                disabled={processing === activeSub.id}
                style={{ padding: 16, borderRadius: 16, background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 800, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                {processing === activeSub.id ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                {t.payAndContinue}
              </button>
              
              <button 
                onClick={async () => {
                  await handleDelete(activeSub.id);
                  setActiveSub(null);
                }}
                disabled={deleting === activeSub.id}
                style={{ padding: 16, borderRadius: 16, background: "rgba(244,63,94,0.1)", color: "#fb7185", border: "1px solid rgba(244,63,94,0.2)", fontWeight: 800, fontSize: 15, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                {deleting === activeSub.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                {t.stopSubscription}
              </button>
              
              <button 
                onClick={() => setActiveSub(null)}
                style={{ padding: 12, borderRadius: 12, background: "transparent", color: "var(--text-muted)", border: "none", fontWeight: 600, fontSize: 14, cursor: "pointer", marginTop: 8 }}
              >
                {t.remindLater}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
