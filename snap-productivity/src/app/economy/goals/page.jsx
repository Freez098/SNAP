"use client";
import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { Target, TrendingUp, Calendar, Plus, Trash2, X, Loader2, Sparkles, PiggyBank } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

const SAVING_PRESETS = [10, 20, 30, 50];

export default function GoalsPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const [goals, setGoals] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [savingGoal, setSavingGoal] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [depositing, setDepositing] = useState(false);
  const [depositError, setDepositError] = useState("");

  const [form, setForm] = useState({ title: "", targetAmount: "", targetDate: "", icon: "🎯" });
  const [depositAmt, setDepositAmt] = useState("");

  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/economy/goals");
      if (res.ok) {
        const data = await res.json();
        setGoals(data.goals || []);
        setBalance(data.balance || 0);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSavingGoal(true);
    try {
      const res = await fetch("/api/economy/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await fetchGoals();
        setShowAddModal(false);
        setForm({ title: "", targetAmount: "", targetDate: "", icon: "🎯" });
      }
    } catch (err) { console.error(err); }
    finally { setSavingGoal(false); }
  };

  const handleAIEstimate = async () => {
    if (!form.title) {
      alert(lang === "ZH" ? "请先填写目标名称！" : lang === "ID" ? "Isi Nama Tujuan terlebih dahulu!" : "Please fill in the Goal Name first!");
      return;
    }
    setEstimating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: form.title, type: "goal_estimator" })
      });
      if (res.ok) {
        const data = await res.json();
        let jsonStr = data.result;
        const match = jsonStr.match(/\{[\s\S]*\}/);
        if (match) jsonStr = match[0];
        const parsed = JSON.parse(jsonStr);
        if (parsed.estimatedPrice) {
          setForm(prev => ({ ...prev, targetAmount: parsed.estimatedPrice.toString() }));
        }
      }
    } catch (err) { console.error("AI estimate failed:", err); }
    finally { setEstimating(false); }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setDepositError("");
    setDepositing(true);
    try {
      const res = await fetch("/api/economy/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: showDepositModal.id, amount: depositAmt }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchGoals();
        setShowDepositModal(null);
        setDepositAmt("");
      } else {
        setDepositError(data.error || "Failed to save");
      }
    } catch (err) { setDepositError("An error occurred"); }
    finally { setDepositing(false); }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      const res = await fetch("/api/economy/goals", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) await fetchGoals();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  return (
    <div className="page-shell">
      <Topbar title={t.goalsTitle} subtitle={t.goalsSub} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* Header */}
          <div className="animate-pop-out flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-end">
            <div>
              <h2 className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>{t.savingGoals}</h2>
              <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginTop: 4 }}>
                {t.availableBalance} <strong style={{ color: "var(--emerald-400)" }}>{formatCurrency(balance)}</strong>
              </p>
            </div>
            <button onClick={() => setShowAddModal(true)}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 99, background: "var(--grad-amber)", border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", boxShadow: "0 8px 20px rgba(245,158,11,0.3)", transition: "all 0.2s" }}
              className="hover:scale-105 active:scale-95">
              <Plus size={16} /> {t.addGoal}
            </button>
          </div>

          {/* AI Recommendation Banner */}
          {balance > 0 && (
            <div className="animate-pop-out" style={{ padding: "18px 22px", borderRadius: 18, background: "linear-gradient(135deg, rgba(139,92,246,0.1) 0%, rgba(245,158,11,0.08) 100%)", border: "1px solid rgba(139,92,246,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <Sparkles size={16} style={{ color: "var(--amber-400)" }} />
                <span style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{t.aiSavingRec}</span>
                <span style={{ fontSize: 10, padding: "2px 8px", background: "rgba(245,158,11,0.15)", color: "var(--amber-400)", borderRadius: 99, fontWeight: 700 }}>AI</span>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {SAVING_PRESETS.map(pct => {
                  const amt = Math.round(balance * pct / 100);
                  return (
                    <button key={pct}
                      onClick={() => { if (goals[0]) { setShowDepositModal(goals[0]); setDepositAmt(amt.toString()); } else { setShowAddModal(true); } }}
                      style={{ padding: "10px 16px", borderRadius: 12, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}
                      className="hover:bg-white/10">
                      <p style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 2 }}>{pct}{t.ofBalance}</p>
                      <p style={{ fontSize: 14, fontWeight: 800, color: "var(--amber-400)" }}>{formatCurrency(amt)}</p>
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 10 }}>
                {t.clickToFill}
              </p>
            </div>
          )}

          {/* Goals Grid */}
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
              <Loader2 size={36} className="animate-spin text-amber-500" />
            </div>
          ) : goals.length === 0 ? (
            <div className="animate-pop-out" style={{ padding: "80px 40px", textAlign: "center", background: "rgba(255,255,255,0.02)", borderRadius: 32, border: "1px dashed var(--border-1)" }}>
              <Target size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
              <p style={{ color: "var(--text-faint)", marginBottom: 20 }}>{t.noGoals}</p>
              <button onClick={() => setShowAddModal(true)} style={{ padding: "10px 24px", background: "var(--grad-amber)", border: "none", borderRadius: 12, color: "#fff", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} className="hover:scale-105">
                {t.createFirstGoal}
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }} className="stagger">
              {goals.map(goal => {
                const pct = Math.min(Math.round((parseFloat(goal.savedAmount) / parseFloat(goal.targetAmount)) * 100), 100);
                const daysLeft = Math.ceil((new Date(goal.targetDate) - Date.now()) / 86400000);
                const remaining = parseFloat(goal.targetAmount) - parseFloat(goal.savedAmount);
                const monthsLeft = Math.ceil(daysLeft / 30);
                const requiredMonthly = monthsLeft > 0 ? Math.ceil(remaining / monthsLeft) : 0;
                const isComplete = pct >= 100;

                return (
                  <div key={goal.id} className="animate-pop-out glass-card" style={{
                    borderRadius: 22, padding: 26, background: "var(--bg-card)",
                    border: isComplete ? "1px solid rgba(16,185,129,0.4)" : "1px solid var(--border-1)",
                    position: "relative", overflow: "hidden"
                  }}>
                    <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: `radial-gradient(circle, ${isComplete ? "rgba(16,185,129,0.18)" : "rgba(245,158,11,0.15)"} 0%, transparent 70%)`, pointerEvents: "none" }} />

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                          {goal.icon}
                        </div>
                        <div>
                          <h3 style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>{goal.title}</h3>
                          <p style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                            <Calendar size={11} />
                            {new Date(goal.targetDate).toLocaleDateString(lang === "ZH" ? "zh-CN" : lang === "ID" ? "id-ID" : "en-US", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {isComplete && <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "rgba(16,185,129,0.15)", color: "var(--emerald-400)" }}>{t.completed}</span>}
                        <button onClick={() => handleDelete(goal.id)} disabled={deleting === goal.id}
                          style={{ background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 8, padding: 6, cursor: "pointer", color: "#fb7185", display: "flex", transition: "all 0.2s" }}
                          className="hover:bg-red-500/20">
                          {deleting === goal.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>

                    <div style={{ marginBottom: 18 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>{formatCurrency(parseFloat(goal.savedAmount))}</span>
                        <span style={{ fontSize: 13, color: "var(--text-faint)", alignSelf: "flex-end" }}>{t.fromTarget} {formatCurrency(parseFloat(goal.targetAmount))}</span>
                      </div>
                      <div className="progress-bar" style={{ height: 10, borderRadius: 99 }}>
                        <div className="progress-fill" style={{ width: `${pct}%`, background: isComplete ? "var(--grad-emerald)" : "var(--grad-amber)", transition: "width 1.2s cubic-bezier(0.34,1.56,0.64,1)" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                        <span style={{ fontSize: 11, color: "var(--text-faint)" }}>{pct}{t.achieved}</span>
                        <span style={{ fontSize: 11, color: isComplete ? "var(--emerald-400)" : "var(--amber-400)", fontWeight: 700 }}>
                          {isComplete ? t.congrats : `${t.remaining2} ${formatCurrency(remaining)}`}
                        </span>
                      </div>
                    </div>

                    {!isComplete && (
                      <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <TrendingUp size={14} style={{ color: "var(--amber-400)" }} />
                          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.monthlyTarget}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 800, color: "var(--amber-400)" }}>
                          {formatCurrency(requiredMonthly)}<span style={{ fontSize: 10, color: "var(--text-faint)", fontWeight: 400 }}>{t.perMonth2}</span>
                        </span>
                      </div>
                    )}

                    {!isComplete && (
                      <button onClick={() => { setShowDepositModal(goal); setDepositAmt(""); setDepositError(""); }}
                        style={{ width: "100%", padding: "13px", borderRadius: 14, background: "var(--grad-amber)", border: "none", color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 8px 20px rgba(245,158,11,0.25)", transition: "all 0.2s" }}
                        className="hover:scale-[1.02] active:scale-[0.98]">
                        <PiggyBank size={16} /> {t.depositNow}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      {/* ── MODAL ADD GOAL ── */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: 480, background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: 32, padding: 32, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 28 }}>
              <h3 style={{ fontSize: 22, fontWeight: 900 }}>{t.newGoal}</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: 4 }}><X size={24} /></button>
            </div>
            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 70px", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.goalName}</label>
                  <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder={t.goalNamePlaceholder} style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", fontSize: 14, boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.goalIcon}</label>
                  <input value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 10px", color: "#fff", outline: "none", fontSize: 22, textAlign: "center" }} />
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", display: "block" }}>{t.targetFund}</label>
                  <button type="button" onClick={handleAIEstimate} disabled={estimating} style={{ display: "flex", alignItems: "center", gap: 4, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", padding: "4px 8px", borderRadius: 8, color: "var(--purple-400)", fontSize: 10, fontWeight: 800, cursor: estimating ? "not-allowed" : "pointer", transition: "all 0.2s" }} className="hover:bg-purple-500/20">
                    {estimating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                    {estimating ? t.estimating2 : t.estimateWithAI}
                  </button>
                </div>
                <input required type="number" value={form.targetAmount} onChange={e => setForm({...form, targetAmount: e.target.value})} placeholder="e.g. 15000000" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}><Calendar size={11} /> {t.deadline}</label>
                <input required type="date" value={form.targetDate} onChange={e => setForm({...form, targetDate: e.target.value})} style={{ width: "100%", background: "#1a1a2e", border: "1px solid var(--border-1)", borderRadius: 14, padding: "13px 14px", color: "#fff", outline: "none", colorScheme: "dark", fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <button disabled={savingGoal} type="submit" style={{ padding: 16, borderRadius: 16, background: "var(--grad-amber)", color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: savingGoal ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: savingGoal ? 0.7 : 1 }}>
                {savingGoal ? <><Loader2 size={16} className="animate-spin" /> {t.creatingGoal}</> : <><Target size={16} /> {t.createGoal}</>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL DEPOSIT ── */}
      {showDepositModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: 440, background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: 32, padding: 32, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 900 }}>{t.saveToGoal}</h3>
                <p style={{ fontSize: 13, color: "var(--text-faint)", marginTop: 4 }}>{showDepositModal.icon} {showDepositModal.title}</p>
              </div>
              <button onClick={() => setShowDepositModal(null)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: 4 }}><X size={24} /></button>
            </div>

            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10, display: "flex", alignItems: "center", gap: 5 }}><Sparkles size={12} /> {t.pctOfBalance}{formatCurrency(balance)}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {SAVING_PRESETS.map(pct => {
                  const amt = Math.round(balance * pct / 100);
                  return (
                    <button key={pct} onClick={() => setDepositAmt(amt.toString())}
                      style={{ padding: "8px 14px", borderRadius: 10, background: depositAmt === amt.toString() ? "var(--grad-amber)" : "rgba(255,255,255,0.05)", border: depositAmt === amt.toString() ? "none" : "1px solid var(--border-1)", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700, transition: "all 0.2s" }}>
                      {pct}% · {formatCurrency(amt)}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleDeposit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, display: "block" }}>{t.targetFund}</label>
                <input required type="number" value={depositAmt} onChange={e => setDepositAmt(e.target.value)} placeholder="0" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: 14, padding: "16px", color: "#fff", outline: "none", fontSize: 18, fontWeight: 700, boxSizing: "border-box" }} />
                {depositError && <p style={{ fontSize: 12, color: "#fb7185", marginTop: 8 }}>⚠️ {depositError}</p>}
              </div>
              <div style={{ padding: "10px 14px", borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-1)", display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: "var(--text-faint)" }}>{t.balanceAfter}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: (balance - parseFloat(depositAmt || 0)) >= 0 ? "var(--emerald-400)" : "#fb7185" }}>
                  {formatCurrency(Math.max(balance - parseFloat(depositAmt || 0), 0))}
                </span>
              </div>
              <button disabled={depositing} type="submit" style={{ padding: 16, borderRadius: 16, background: "var(--grad-amber)", color: "#fff", border: "none", fontWeight: 900, fontSize: 15, cursor: depositing ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 15px 30px rgba(245,158,11,0.4)", opacity: depositing ? 0.7 : 1 }}>
                {depositing ? <><Loader2 size={16} className="animate-spin" /> {t.depositing}</> : <><PiggyBank size={16} /> {t.depositNow}</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
