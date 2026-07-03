"use client";
import { useState, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { FolderOpen, Sparkles, CheckCircle2, Circle, Clock, Calendar, ChevronDown, ChevronUp, Plus, Target, Trash2, Cpu, Loader2, Send } from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { useNotificationStore } from "@/store/notification-store";
import { useAIFetch } from "@/hooks/useAIFetch";
import { translations } from "@/lib/translations";

export default function PlannerPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [expandedStep, setExpandedStep] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [manualStepTitle, setManualStepTitle] = useState("");
  const [mounted, setMounted] = useState(false);
  
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const addNotification = useNotificationStore(state => state.addNotification);
  const { aiFetch } = useAIFetch();
  const locale = lang === "ZH" ? "zh-CN" : (lang === "ID" ? "id-ID" : "en-US");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch("/api/planner");
        if (res.ok) {
          const data = await res.json();
          setProjects(data);
          if (data.length > 0) setExpanded(data[0].id.toString());
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const toggleStep = async (pId, sId, currentDone) => {
    try {
      const res = await fetch("/api/planner/steps", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepId: sId, done: !currentDone })
      });
      
      if (res.ok) {
        const updatedProject = await res.json();
        setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const addManualStep = async (pId) => {
    if (!manualStepTitle.trim()) return;
    try {
      const res = await fetch("/api/planner/steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: pId, title: manualStepTitle, estimatedHours: 1 })
      });
      if (res.ok) {
        const updatedProject = await res.json();
        setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
        setManualStepTitle("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteProject = async (pId) => {
    if (!confirm(t.deleteProject)) return;
    
    try {
      const res = await fetch("/api/planner/steps", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: pId })
      });
      
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== pId));
        addNotification({
          title: "Project Deleted",
          desc: "Project has been removed from your planner.",
          icon: Trash2,
          color: "var(--rose-400)"
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const createManualProject = async () => {
    if (!newTitle || !newDeadline) return;
    setGenerating(true);
    try {
        const dbRes = await fetch("/api/planner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: newTitle,
              deadline: newDeadline,
              steps: [] // Empty steps for manual
            })
          });
    
          if (dbRes.ok) {
            const newProj = await dbRes.json();
            setProjects([newProj, ...projects]);
            setExpanded(newProj.id.toString());
            setShowForm(false);
            setNewTitle("");
            setNewDeadline("");
          }
    } catch (e) {
        console.error(e);
    } finally {
        setGenerating(false);
    }
  };

  const generate = async () => {
    if (!newTitle || !newDeadline) return;
    setGenerating(true);
    try {
      // 1. Generate via AI (useAIFetch auto-shows notification on quota/error)
      const langLabel = lang === "ZH" ? "CHINESE" : (lang === "ID" ? "INDONESIAN" : "ENGLISH");
      const { data: aiData, isQuota, error: aiError } = await aiFetch('/api/generate', { 
        prompt: `[Instruction: You MUST reply in ${langLabel} language.] \n\nCreate task steps for: ${newTitle} with deadline ${newDeadline}. Each step must include 'title', 'description' (a brief explanation), and 'estimatedHours'.`, 
        type: 'planner'
      });
      
      if (!aiData || aiError) { setGenerating(false); return; }
      
      const jsonText = aiData.result.replace(/```json/g, '').replace(/```/g, '').trim();
      const stepsArray = JSON.parse(jsonText);

      // 2. Save to DB
      const dbRes = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          deadline: newDeadline,
          steps: stepsArray
        })
      });

      if (dbRes.ok) {
        const newProj = await dbRes.json();
        setProjects([newProj, ...projects]);
        setExpanded(newProj.id.toString());
        addNotification({
          title: "Plan Generated",
          desc: "AI has successfully created your project roadmap.",
          icon: Sparkles,
          color: "var(--purple-400)"
        });
      }
    } catch (e) {
      console.error(e);
      alert(e.message || "Error generating plan.");
    } finally {
      setGenerating(false);
      setShowForm(false);
      setNewTitle("");
      setNewDeadline("");
    }
  };

  return (
    <div className="page-shell">
      <Topbar title={t.plannerTitle} subtitle={t.plannerSub} />
      <div className="page-scroll">
        <div className="page-container page-stack" style={{ paddingBottom: "100px" }}>
          
          <div className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-end mb-5">
            <div>
              <h2 className="font-display" style={{ fontSize: 24, fontWeight: 900, letterSpacing: "-0.02em" }}>{t.academicProjects}</h2>
              <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>{t.academicProjectsDesc}</p>
            </div>
            <button onClick={() => setShowForm(!showForm)} className="snap-btn snap-btn-primary" style={{ padding: "10px 24px", borderRadius: 14, background: "var(--grad-purple)", width: "fit-content" }}>
              <Plus size={18} /> {t.addProject}
            </button>
          </div>

          {/* Form */}
          {showForm && (
            <div className="fade-in-up" style={{ padding: 32, borderRadius: 24, background: "rgba(139,92,246,0.05)", border: "1px solid rgba(139,92,246,0.15)", position: "relative", overflow: "hidden", marginBottom: 24 }}>
              <div style={{ position: "absolute", top: -50, right: -20, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)", pointerEvents: "none" }} />
              <h3 style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 800, color: "var(--purple-400)", marginBottom: 24 }}>
                <Sparkles size={20} /> {t.aiSmartPlanner}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>{t.taskTitleLabel}</label>
                  <input className="snap-input" placeholder={t.taskTitlePlaceholder} value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ padding: "14px 18px" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>{t.deadlineLabel}</label>
                  <input type="date" className="snap-input" value={newDeadline} onChange={e => setNewDeadline(e.target.value)} style={{ colorScheme: "dark", padding: "14px 18px" }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button className="snap-btn snap-btn-primary" onClick={generate} disabled={generating || !newTitle || !newDeadline} style={{ flex: 1, justifyContent: "center", background: "var(--grad-purple)", padding: "16px", borderRadius: "14px", opacity: !newTitle || !newDeadline ? 0.5 : 1 }}>
                  {generating ? <><Loader2 size={18} className="animate-spin" /> {t.aiPlanning}</> : t.generateWithAI}
                </button>
                <button className="snap-btn" onClick={createManualProject} disabled={generating || !newTitle || !newDeadline} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "#fff", padding: "0 24px", borderRadius: 14 }}>
                    {t.manualAdd}
                </button>
              </div>
            </div>
          )}

          {/* List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "60px", color: "var(--text-faint)" }}>
                <Loader2 size={40} className="animate-spin" style={{ margin: "0 auto 16px" }} />
                <p>{t.loadingProjects}</p>
              </div>
            ) : projects.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 40px", borderRadius: 32, background: "rgba(255,255,255,0.02)", border: "1px dashed var(--border-1)" }}>
                <FolderOpen size={48} style={{ opacity: 0.1, margin: "0 auto 20px" }} />
                <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>{t.noProjects}</p>
                <p style={{ fontSize: 13, color: "var(--text-faint)", marginTop: 4 }}>{t.noProjectsDesc}</p>
              </div>
            ) : (
              projects.map(p => {
                const daysLeft = Math.ceil((new Date(p.deadline) - Date.now()) / 86400000);
                const doneCount = p.steps?.filter(s => s.done).length || 0;
                const totalHours = p.steps?.reduce((a, s) => a + s.estimatedHours, 0) || 0;
                const remHours = p.steps?.filter(s => !s.done).reduce((a, s) => a + s.estimatedHours, 0) || 0;
                const isExpanded = expanded === p.id.toString();
                const pct = p.progress;

                return (
                  <div key={p.id} style={{ borderRadius: 24, overflow: "hidden", background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", transition: "all 0.3s ease", transform: isExpanded ? "scale(1.01)" : "scale(1)" }}>
                    {/* Header toggle */}
                    <div style={{ position: "relative" }}>
                      <div role="button" tabIndex={0} onClick={() => setExpanded(isExpanded ? null : p.id.toString())} onKeyDown={e => e.key === "Enter" && setExpanded(isExpanded ? null : p.id.toString())} style={{ width: "100%", display: "flex", alignItems: "flex-start", gap: 20, padding: 28, background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
                        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--grad-purple)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 10px 25px rgba(139,92,246,0.25)" }}>
                          <FolderOpen size={24} color="#fff" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                            <h3 className="font-display" style={{ fontSize: 18, fontWeight: 900, color: "#fff", letterSpacing: "-0.01em" }}>{p.title}</h3>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <button 
                                onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }}
                                style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", color: "var(--rose-400)", padding: "6px", borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                                className="hover:bg-rose-500/20"
                              >
                                <Trash2 size={16} />
                              </button>
                              <span style={{ fontSize: 12, fontWeight: 900, padding: "5px 12px", borderRadius: 99, background: pct >= 100 ? "rgba(34,197,94,0.15)" : "rgba(139,92,246,0.15)", color: pct >= 100 ? "#22c55e" : "var(--purple-400)" }}>{pct}%</span>
                              {isExpanded ? <ChevronUp size={20} color="var(--text-faint)" /> : <ChevronDown size={20} color="var(--text-faint)" />}
                            </div>
                          </div>
                          
                          {mounted && (
                            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
                               <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)" }}><Calendar size={14} /> Deadline: {new Date(p.deadline).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}</span>
                              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: daysLeft < 7 ? "var(--rose-400)" : "var(--amber-400)", fontWeight: 800 }}><Clock size={14} /> {daysLeft <= 0 ? t.deadlinePassed : `${daysLeft} ${t.daysLeft}`}</span>
                            </div>
                          )}

                          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <div style={{ flex: 1, height: 8, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${pct}%`, background: pct >= 100 ? "var(--grad-emerald)" : "var(--grad-purple)", transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)" }} />
                            </div>
                            {mounted && <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 700, flexShrink: 0 }}>{doneCount} / {p.steps?.length || 0} {t.tasksLabel}</span>}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Steps List */}
                    {isExpanded && (
                      <div className="fade-in-up" style={{ padding: "0 28px 28px", borderTop: "1px solid var(--border-1)", background: "rgba(255,255,255,0.01)" }}>
                        <div style={{ display: "flex", gap: 24, padding: "20px 0 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--purple-400)" }} />
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.totalLabel} <strong style={{ color: "#fff" }}>{totalHours} {t.hrs}</strong></span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--amber-400)" }} />
                            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.remainingLabel} <strong style={{ color: "var(--amber-400)" }}>{remHours} {t.hrs}</strong></span>
                          </div>
                        </div>
                        
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {p.steps?.map((s, i) => {
                            const isStepExpanded = expandedStep === s.id;
                            return (
                            <div key={s.id} 
                              style={{ display: "flex", flexDirection: "column", gap: 8, padding: "16px 20px", borderRadius: 16, background: s.done ? "rgba(34,197,94,0.05)" : "rgba(255,255,255,0.02)", border: `1px solid ${s.done ? "rgba(34,197,94,0.2)" : "var(--border-1)"}`, transition: "all 0.2s" }} className="hover:!border-white/20">
                              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                <span style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "var(--text-faint)", flexShrink: 0 }}>{i + 1}</span>
                                <button onClick={() => toggleStep(p.id, s.id, s.done)} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
                                  {s.done ? <CheckCircle2 size={20} color="#22c55e" style={{ flexShrink: 0 }} /> : <Circle size={20} color="var(--text-faint)" style={{ flexShrink: 0 }} />}
                                </button>
                                <span onClick={() => setExpandedStep(isStepExpanded ? null : s.id)} style={{ flex: 1, fontSize: 14, color: s.done ? "var(--text-faint)" : "#fff", fontWeight: 500, textDecoration: s.done ? "line-through" : "none", cursor: "pointer" }}>{s.title}</span>
                                <div style={{ padding: "4px 10px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", fontSize: 11, color: "var(--text-muted)", fontWeight: 700 }}>~{s.estimatedHours}h</div>
                                <button onClick={() => setExpandedStep(isStepExpanded ? null : s.id)} style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
                                  {isStepExpanded ? <ChevronUp size={16} color="var(--text-faint)" /> : <ChevronDown size={16} color="var(--text-faint)" />}
                                </button>
                              </div>
                              {isStepExpanded && s.description && (
                                <div className="fade-in-up" style={{ paddingLeft: 44, paddingRight: 40, marginTop: 4 }}>
                                  <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5, background: "rgba(0,0,0,0.2)", padding: 12, borderRadius: 12, border: "1px solid var(--border-1)" }}>
                                    {s.description}
                                  </p>
                                </div>
                              )}
                            </div>
                          )})}

                          {/* Manual Step Input */}
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8, padding: "0 4px" }}>
                             <input 
                                className="snap-input" 
                                placeholder={t.addManualStep}
                                value={manualStepTitle}
                                onChange={e => setManualStepTitle(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addManualStep(p.id)}
                                style={{ flex: 1, padding: "12px 16px", borderRadius: 12, fontSize: 13 }}
                             />
                             <button onClick={() => addManualStep(p.id)} style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--purple-400)", cursor: "pointer" }}>
                                <Send size={18} />
                             </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
