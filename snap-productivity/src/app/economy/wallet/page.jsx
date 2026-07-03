"use client";

import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import Link from "next/link";
import { 
  Plus, Search, Wallet as WalletIcon, CreditCard, TrendingUp, 
  MoreVertical, Loader2, X, Save, ArrowUpRight, ArrowDownLeft,
  Calendar, Zap, Smartphone, Music, Play, Globe, Sparkles, Trash2
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLangStore } from "@/store/lang-store";
import { useAIFetch } from "@/hooks/useAIFetch";
import { translations } from "@/lib/translations";

const SUB_COLORS = ["#e50914", "#1db954", "#10a37f", "#6366f1", "#f59e0b", "#ec4899"];
const SUB_ICONS = { Streaming: <Play size={18} />, Music: <Music size={18} />, AI: <Zap size={18} />, Cloud: <Globe size={18} />, default: <CreditCard size={18} /> };

export default function WalletPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats] = useState({ balance: 0, spent: 0 });
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  const [showModal, setShowModal] = useState(false);
  const [newExp, setNewExp] = useState({ description: "", amount: "", category: "Food", emoji: "🍔" });
  const [saving, setSaving] = useState(false);
  
  // AI NLP state for modal
  const [nlpText, setNlpText] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const { aiFetch } = useAIFetch();

  // Edit Wallet State
  const [showEditWallet, setShowEditWallet] = useState(false);
  const [editWalletData, setEditWalletData] = useState({ balance: "", monthlyBudget: "" });
  const [savingWallet, setSavingWallet] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchData = async () => {
    try {
      const [expRes, statsRes, subsRes] = await Promise.all([
        fetch("/api/economy/expenses"),
        fetch("/api/dashboard/stats"),
        fetch("/api/economy/subscriptions")
      ]);
      
      if (expRes.ok && statsRes.ok) {
        const expData = await expRes.json();
        const statsData = await statsRes.json();
        setExpenses(expData.expenses);
        setStats({ 
          balance: statsData.economy?.balance || 0, 
          spent: statsData.economy?.totalSpent || 0,
          monthlyBudget: statsData.economy?.monthlyBudget || 0,
          dailyLimit: statsData.economy?.dailyLimit || 0
        });
      }
      
      if (subsRes.ok) {
        const subsData = await subsRes.json();
        setSubs(subsData.subscriptions || []);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { 
    fetchData(); 
    
    // Polling every 30s for real-time updates
    const interval = setInterval(fetchData, 30000);
    
    // Refresh on window focus
    const handleFocus = () => fetchData();
    window.addEventListener("focus", handleFocus);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const handleAIGenerate = async () => {
    if (!nlpText.trim()) return;
    setAiGenerating(true);
    try {
      const { data, error } = await aiFetch("/api/generate", {
        prompt: `Ekstrak informasi transaksi dari kalimat ini: "${nlpText}"\n\nBalas HANYA dengan JSON format ini (tanpa penjelasan apapun):\n{"description": "nama item singkat", "amount": angka_saja, "category": "Food|Transport|Health|Fun|Bills", "emoji": "emoji_1karakter"}`,
        type: "optimizer"
      });
      if (!data || error) { setAiGenerating(false); return; }
      
      const raw = data.result;
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const expData = {
          description: parsed.description || nlpText,
          amount: parsed.amount?.toString() || "0",
          category: parsed.category || "Food",
          emoji: parsed.emoji || "💸"
        };
        const saveRes = await fetch("/api/economy/expenses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(expData),
        });
        if (saveRes.ok) {
          await fetchData();
          setShowModal(false);
          setNlpText("");
          setNewExp({ description: "", amount: "", category: "Food", emoji: "🍔" });
        }
      }
    } catch (err) { console.error(err); }
    finally { setAiGenerating(false); }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/economy/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExp),
      });
      if (res.ok) {
        await fetchData();
        setShowModal(false);
        setNewExp({ description: "", amount: "", category: "Food", emoji: "🍔" });
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleSaveWallet = async (e) => {
    e.preventDefault();
    setSavingWallet(true);
    try {
      const res = await fetch("/api/economy/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editWalletData),
      });
      if (res.ok) {
        await fetchData();
        setShowEditWallet(false);
      }
    } catch (err) { console.error(err); }
    finally { setSavingWallet(false); }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch("/api/economy/expenses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) await fetchData();
    } catch (err) { console.error(err); }
  };

  const filtered = expenses.filter(e => 
    e.description.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#05050d" }}>
        <Loader2 className="animate-spin text-purple-500" size={40} />
      </div>
    );
  }

  return (
    <main style={{ flex: 1, background: "var(--bg-deep)", overflowY: "auto" }}>
      <Topbar title={lang === "ID" ? "Smart Wallet" : "Smart Wallet"} subtitle={lang === "ID" ? "Sistem Keuangan Terpadu" : "Integrated Financial System"} />

      <div style={{ padding: "clamp(16px, 3vw, 32px)", maxWidth: "1400px", margin: "0 auto" }}>
        
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          
          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }} className="stagger">
              
              <div className="animate-pop-out" style={{ 
                background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)", 
                padding: "30px", borderRadius: "28px", color: "#fff",
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
                position: "relative", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)"
              }}>
                <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "150px", height: "150px", background: "var(--grad-purple)", filter: "blur(60px)", opacity: 0.3 }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px" }}>
                  <div>
                    <p style={{ fontSize: "12px", opacity: 0.6, fontWeight: 600, letterSpacing: "0.05em" }}>{t.balance.toUpperCase()}</p>
                    <h2 style={{ fontSize: "36px", fontWeight: 900, marginTop: "6px" }}>{formatCurrency(stats.balance)}</h2>
                  </div>
                  <div style={{ width: "45px", height: "30px", borderRadius: "6px", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: "15px", height: "15px", borderRadius: "50%", background: "#eb001b", opacity: 0.8 }} />
                    <div style={{ width: "15px", height: "15px", borderRadius: "50%", background: "#f79e1b", opacity: 0.8, marginLeft: "-8px" }} />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <p style={{ fontSize: "16px", fontWeight: 600, letterSpacing: "0.2em" }}>•••• 5290</p>
                  <button onClick={() => { setEditWalletData({ balance: stats.balance, monthlyBudget: stats.monthlyBudget }); setShowEditWallet(true); }} style={{ fontSize: "12px", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", padding: "6px 12px", borderRadius: "8px", cursor: "pointer", backdropFilter: "blur(4px)" }} className="hover:bg-white/20">
                    {t.editWallet.toUpperCase()}
                  </button>
                </div>
              </div>

              <div className="animate-pop-out" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                 <div className="surface-glow" style={{ padding: "24px", borderRadius: "24px", border: "1px solid var(--border-1)", flex: 1, display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(52,211,153,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                       <ArrowUpRight size={20} className="text-emerald-400" />
                    </div>
                    <div>
                        <p style={{ fontSize: "12px", color: "var(--text-faint)" }}>{t.monthlyBudgetLabel.toUpperCase()}</p>
                       <p style={{ fontSize: "18px", fontWeight: 700, color: "#fff" }}>{formatCurrency(stats.monthlyBudget)}</p>
                    </div>
                 </div>
                 <div className="surface-glow" style={{ padding: "24px", borderRadius: "24px", border: "1px solid var(--border-1)", flex: 1, display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(244,63,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                       <ArrowDownLeft size={20} className="text-rose-400" />
                    </div>
                    <div>
                        <p style={{ fontSize: "12px", color: "var(--text-faint)" }}>{t.spent.toUpperCase()}</p>
                       <p style={{ fontSize: "18px", fontWeight: 700, color: "#fff" }}>{formatCurrency(stats.spent)}</p>
                    </div>
                 </div>
              </div>
            </div>

            <section className="animate-pop-out" style={{ animationDelay: "150ms" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
                 <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff" }}>{t.historyTitle}</h3>
                <div style={{ display: "flex", gap: "12px" }}>
                  <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", borderRadius: "12px", display: "flex", alignItems: "center", padding: "0 14px" }}>
                    <Search size={16} className="text-faint" />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={t.searchPlaceholder} style={{ background: "transparent", border: "none", outline: "none", color: "#fff", padding: "10px", fontSize: "14px", width: "150px" }} />
                  </div>
                  <button onClick={() => setShowModal(true)} style={{ background: "var(--grad-purple)", border: "none", borderRadius: "12px", color: "#fff", padding: "10px 20px", fontSize: "14px", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", boxShadow: "0 10px 25px rgba(124,58,237,0.3)" }}>
                    <Plus size={18} /> {t.addTransaction}
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {filtered.length === 0 ? (
                  <div style={{ padding: "100px 40px", textAlign: "center", background: "rgba(255,255,255,0.02)", borderRadius: "32px", border: "1px dashed var(--border-1)" }}>
                    <Smartphone size={48} className="text-faint" style={{ marginBottom: "20px", opacity: 0.3 }} />
                    <p style={{ color: "var(--text-faint)" }}>Belum ada aktivitas transaksi.</p>
                  </div>
                ) : (
                  <>
            {filtered.slice(0, 4).map((item) => {
              const isReceipt = item.description.includes(" || ");
              const descParts = item.description.split(" || ");
              const title = descParts[0];
              const details = descParts[1];

              return (
                <div 
                  key={item.id} 
                  className="surface-hover" 
                  onClick={() => {
                    if (isReceipt) {
                      setSelectedReceipt({
                        merchant: title,
                        date: new Date(item.date).toLocaleDateString() + " " + new Date(item.date).toLocaleTimeString(),
                        amount: item.amount,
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
                    padding: "18px 24px", 
                    background: "rgba(255,255,255,0.025)", 
                    border: "1px solid var(--border-1)", 
                    borderRadius: "22px", 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "20px",
                    cursor: isReceipt ? "pointer" : "default"
                  }}
                >
                  <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>
                    {item.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h4 style={{ fontSize: "15px", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</h4>
                      {isReceipt && (
                        <span style={{ fontSize: "9px", background: "rgba(16,185,129,0.15)", color: "var(--emerald-400)", padding: "2px 6px", borderRadius: "6px", fontWeight: 800, letterSpacing: "0.05em", textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 4 }}>
                          📄 {lang === "ID" ? "Struk" : "Receipt"}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: "12.5px", color: "var(--text-faint)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {isReceipt ? details : item.category} • {new Date(item.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>-{formatCurrency(item.amount)}</p>
                    <span style={{ fontSize: "10px", color: "#34d399", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>Success</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                    style={{ background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "10px", padding: "8px", cursor: "pointer", color: "#fb7185", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s", zIndex: 10 }}
                    className="hover:bg-rose-500/20"
                    title="Hapus transaksi"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}

                    {filtered.length > 4 && (
                      <Link href="/economy/history" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px", borderRadius: "18px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)", color: "var(--purple-400)", fontWeight: 800, fontSize: "14px", textDecoration: "none", transition: "all 0.2s" }} className="hover:bg-purple-500/15">
                        📋 Tampilkan {filtered.length - 4} Transaksi Lainnya →
                      </Link>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>

          <aside className="animate-pop-out" style={{ display: "flex", flexDirection: "column", gap: "32px", animationDelay: "200ms" }}>
            
            {/* Quick Insights */}
            {(() => {
              const todayStr = new Date().toLocaleDateString();
              const todaySpent = expenses
                .filter(e => new Date(e.date).toLocaleDateString() === todayStr)
                .reduce((acc, curr) => acc + curr.amount, 0);
              
              const isOverLimit = stats.dailyLimit > 0 && todaySpent > stats.dailyLimit;
              
              if (isOverLimit) {
                return (
                  <div className="danger-pop-out" style={{ padding: "30px", borderRadius: "32px", border: "1px solid var(--rose-500)" }}>
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#fff", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <TrendingUp size={18} className="text-rose-400" /> AI Spending Alert
                    </h3>
                    <div style={{ padding: "20px", background: "rgba(225, 29, 72, 0.15)", borderRadius: "18px", border: "1px solid rgba(225, 29, 72, 0.3)", marginBottom: "20px" }}>
                        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.9)", lineHeight: 1.6 }}>
                          {lang === "ID" 
                              ? `Peringatan! Pengeluaran hari ini (${formatCurrency(todaySpent)}) sudah melewati batas harian (${formatCurrency(stats.dailyLimit)}). Segera kurangi pengeluaran!`
                              : `Warning! Today's spending (${formatCurrency(todaySpent)}) has exceeded your daily limit (${formatCurrency(stats.dailyLimit)}). Cut back now!`}
                        </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                          <span style={{ color: "var(--rose-400)", fontWeight: 800 }}>MONTHLY LIMIT</span>
                          <span style={{ color: "var(--rose-400)", fontWeight: 900 }}>{formatCurrency(stats.spent)} / {formatCurrency(stats.monthlyBudget)}</span>
                      </div>
                      <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ width: `${Math.min(Math.round((stats.spent / (stats.monthlyBudget || 1)) * 100), 100)}%`, height: "100%", background: "var(--grad-rose)", transition: "width 1s" }} />
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div className="surface-glow" style={{ padding: "30px", borderRadius: "32px", border: "1px solid var(--border-1)" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#fff", marginBottom: "24px", display: "flex", alignItems: "center", gap: "10px" }}>
                      <Sparkles size={18} className="text-emerald-400" /> AI Smart Insight
                  </h3>
                  <div style={{ padding: "20px", background: "rgba(16, 185, 129, 0.1)", borderRadius: "18px", border: "1px solid rgba(16, 185, 129, 0.2)", marginBottom: "20px" }}>
                      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.9)", lineHeight: 1.6 }}>
                        {lang === "ID" 
                            ? `Bagus! Pengeluaran Anda hari ini (${formatCurrency(todaySpent)}) terkendali di bawah limit harian (${formatCurrency(stats.dailyLimit)}). Pertahankan!`
                            : `Great job! Your spending today (${formatCurrency(todaySpent)}) is safely below your daily limit (${formatCurrency(stats.dailyLimit)}). Keep it up!`}
                      </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                        <span style={{ color: "var(--emerald-400)", fontWeight: 800 }}>MONTHLY LIMIT</span>
                        <span style={{ color: "var(--emerald-400)", fontWeight: 900 }}>{formatCurrency(stats.spent)} / {formatCurrency(stats.monthlyBudget)}</span>
                    </div>
                    <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden" }}>
                        <div style={{ width: `${Math.min(Math.round((stats.spent / (stats.monthlyBudget || 1)) * 100), 100)}%`, height: "100%", background: "var(--grad-emerald)", transition: "width 1s" }} />
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Subscriptions (Visual Variety) */}
            <div className="danger-pop-out" style={{ padding: "24px", borderRadius: "32px", animationDelay: "200ms", border: "1px solid var(--rose-500)" }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#fff" }}>Subscriptions</h3>
                  <Link href="/economy/subscriptions" style={{ background: "transparent", border: "none", color: "var(--purple-400)", fontSize: "12px", fontWeight: 700, cursor: "pointer", textDecoration: "none" }}>Manage →</Link>
               </div>
               <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {subs.slice(0, 3).map((sub, index) => {
                    const billDate = new Date(sub.nextBillDate);
                    const isOverdue = billDate <= new Date();
                    return (
                    <div key={sub.id} style={{ 
                      padding: "16px", borderRadius: "18px", background: "rgba(255,255,255,0.03)", 
                      border: "1px solid var(--border-1)", display: "flex", alignItems: "center", gap: "14px"
                    }}>
                       <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: SUB_COLORS[index % SUB_COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                          {SUB_ICONS[sub.category] || SUB_ICONS.default}
                       </div>
                       <div style={{ flex: 1 }}>
                          <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{sub.name}</p>
                          <p style={{ fontSize: "11px", color: isOverdue ? "var(--rose-400)" : "var(--text-faint)" }}>
                            Next: {billDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                          </p>
                       </div>
                       <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{formatCurrency(sub.amount)}</p>
                    </div>
                  )})}
                  
                  {subs.length === 0 && (
                    <p style={{ fontSize: "12px", color: "var(--text-faint)", textAlign: "center", padding: "10px 0" }}>Belum ada langganan aktif.</p>
                  )}
                  <button style={{ padding: "14px", borderRadius: "18px", background: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-1)", color: "var(--text-faint)", fontSize: "13px", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                     <Plus size={14} /> Add Subscription
                  </button>
               </div>
            </div>

          </aside>
        </div>
      </div>

      {/* ── MODAL ADD EXPENSE ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ width: "100%", maxWidth: "480px", background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: "32px", padding: "32px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "30px" }}>
              <h3 style={{ fontSize: "22px", fontWeight: 900, color: "#fff" }}>New Transaction</h3>
              <button onClick={() => setShowModal(false)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer" }}><X size={24} /></button>
            </div>

            <form onSubmit={handleAddExpense} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              
              {/* AI Natural Language Input */}
              <div style={{ padding: "16px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)", borderRadius: "16px" }}>
                <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--purple-400)", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Sparkles size={13} /> AI Generate — ketik dalam bahasa bebas
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                  <input 
                    type="text" 
                    value={nlpText} 
                    onChange={e => setNlpText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAIGenerate())}
                    placeholder='e.g. "beli kopi tadi pagi 25rb" atau "bayar ojol 18000"' 
                    style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "12px", padding: "12px", color: "#fff", outline: "none", fontSize: "13px" }} 
                  />
                  <button 
                    type="button" 
                    onClick={handleAIGenerate} 
                    disabled={aiGenerating || !nlpText.trim()}
                    style={{ padding: "12px 16px", background: "var(--grad-purple)", border: "none", borderRadius: "12px", color: "#fff", fontWeight: 700, fontSize: "12px", cursor: aiGenerating ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap" }}
                  >
                    {aiGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {aiGenerating ? "..." : "Generate"}
                  </button>
                </div>
                <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "8px" }}>AI akan otomatis mengisi form di bawah. Tekan Enter atau klik Generate.</p>
              </div>

              <div style={{ borderTop: "1px solid var(--border-1)", margin: "0 -4px" }} />

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>What did you spend on?</label>
                <input required type="text" value={newExp.description} onChange={e => setNewExp({...newExp, description: e.target.value})} placeholder="e.g. Starlink Subscription" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", outline: "none" }} />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>How much? (Rp)</label>
                <input required type="number" value={newExp.amount} onChange={e => setNewExp({...newExp, amount: e.target.value})} placeholder="100000" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", outline: "none" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>Category</label>
                  <select value={newExp.category} onChange={e => setNewExp({...newExp, category: e.target.value})} style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", outline: "none" }}>
                    <option value="Food" style={{ background: "var(--bg-card)" }}>🍔 Food</option>
                    <option value="Transport" style={{ background: "var(--bg-card)" }}>🚗 Transport</option>
                    <option value="Health" style={{ background: "var(--bg-card)" }}>🏥 Health</option>
                    <option value="Fun" style={{ background: "var(--bg-card)" }}>🎮 Entertainment</option>
                    <option value="Bills" style={{ background: "var(--bg-card)" }}>🧾 Bills</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>Icon Emoji</label>
                  <input type="text" value={newExp.emoji} onChange={e => setNewExp({...newExp, emoji: e.target.value})} style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", textAlign: "center", fontSize: "20px" }} />
                </div>
              </div>

              <button disabled={saving} type="submit" style={{ marginTop: "12px", padding: "16px", borderRadius: "16px", background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 900, fontSize: "15px", cursor: "pointer", boxShadow: "0 15px 30px rgba(124,58,237,0.4)" }}>
                {saving ? "Processing..." : "Complete Transaction"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL EDIT WALLET SETUP ── */}
      {showEditWallet && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div className="animate-pop-out" style={{ width: "100%", maxWidth: "480px", background: "var(--bg-surface)", border: "1px solid var(--border-2)", borderRadius: "32px", padding: "32px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "30px" }}>
              <h3 style={{ fontSize: "22px", fontWeight: 900, color: "#fff" }}>Wallet Setup</h3>
              <button onClick={() => setShowEditWallet(false)} style={{ background: "transparent", border: "none", color: "var(--text-faint)", cursor: "pointer" }}><X size={24} /></button>
            </div>

            <form onSubmit={handleSaveWallet} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>Available Balance (Rp)</label>
                <input required type="number" value={editWalletData.balance} onChange={e => setEditWalletData({...editWalletData, balance: e.target.value})} placeholder="e.g. 5000000" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", outline: "none" }} />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px", display: "block" }}>Monthly Budget Limit (Rp)</label>
                <input required type="number" value={editWalletData.monthlyBudget} onChange={e => setEditWalletData({...editWalletData, monthlyBudget: e.target.value})} placeholder="e.g. 1500000" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)", borderRadius: "14px", padding: "14px", color: "#fff", outline: "none" }} />
                <p style={{ fontSize: "11px", color: "var(--text-faint)", marginTop: "8px" }}>Warning alerts will be triggered based on this limit.</p>
              </div>

              <button disabled={savingWallet} type="submit" style={{ marginTop: "12px", padding: "16px", borderRadius: "16px", background: "var(--grad-purple)", color: "#fff", border: "none", fontWeight: 900, fontSize: "15px", cursor: "pointer", boxShadow: "0 15px 30px rgba(124,58,237,0.4)" }}>
                {savingWallet ? "Saving..." : "Save Wallet Settings"}
              </button>
            </form>
          </div>
        </div>
      )}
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
    </main>
  );
}
