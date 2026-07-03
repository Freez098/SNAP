"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Topbar from "@/components/shared/Topbar";
import {
  Search, Globe, Video, FileText, BookOpen, Code2,
  ArrowUpRight, X, Loader2, Sparkles, Clock, TrendingUp,
  ExternalLink, ChevronRight
} from "lucide-react";

const TYPE_CONFIG = {
  video:    { Icon: Video,    label: "Video",     color: "#fb7185", bg: "rgba(244,63,94,0.12)"  },
  academic: { Icon: BookOpen, label: "Academic",  color: "#a78bfa", bg: "rgba(168,85,247,0.12)" },
  document: { Icon: FileText, label: "Document",  color: "#fbbf24", bg: "rgba(245,158,11,0.12)" },
  article:  { Icon: FileText, label: "Article",   color: "#34d399", bg: "rgba(16,185,129,0.12)" },
  code:     { Icon: Code2,    label: "Code",      color: "#22d3ee", bg: "rgba(6,182,212,0.12)"  },
  wiki:     { Icon: BookOpen, label: "Wiki",      color: "#60a5fa", bg: "rgba(59,130,246,0.12)" },
  web:      { Icon: Globe,    label: "Web",       color: "#60a5fa", bg: "rgba(59,130,246,0.12)" },
};

// Recent searches stored locally
function getRecent() {
  try { return JSON.parse(localStorage.getItem("snap_search_recent") || "[]"); } catch { return []; }
}
function saveRecent(query) {
  try {
    const prev = getRecent().filter(q => q !== query);
    localStorage.setItem("snap_search_recent", JSON.stringify([query, ...prev].slice(0, 8)));
  } catch {}
}

export default function ResourcesPage() {
  const [query, setQuery]             = useState("");
  const [loading, setLoading]         = useState(false);
  const [results, setResults]         = useState(null);
  const [related, setRelated]         = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [recent, setRecent]           = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [totalCount, setTotalCount]   = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => { setRecent(getRecent()); }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const doSearch = useCallback(async (q) => {
    const searchQuery = (q || query).trim();
    if (!searchQuery) return;
    setLoading(true);
    setResults(null);
    setRelated([]);
    setActiveFilter("all");
    setShowDropdown(false);
    saveRecent(searchQuery);
    setRecent(getRecent());

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Gagal melakukan pencarian.");
      setResults(data.results || []);
      setRelated(data.relatedSearches || []);
      setTotalCount(data.total || 0);
    } catch (e) {
      setResults([]);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKey = (e) => {
    if (e.key === "Enter") doSearch();
    if (e.key === "Escape") { setShowDropdown(false); inputRef.current?.blur(); }
  };

  const clearQuery = () => {
    setQuery("");
    setResults(null);
    setRelated([]);
    inputRef.current?.focus();
  };

  // Filter tabs
  const filters = ["all", "web", "video", "academic", "article", "document", "code"];
  const filteredResults = !results ? [] :
    activeFilter === "all" ? results :
    results.filter(r => r.type === activeFilter);

  const hasResults = results !== null;

  return (
    <div className="page-shell">
      <Topbar title="AI Resource Finder" subtitle="Fitur #4 · Real-Time Search" />
      <div className="page-scroll">
        <div style={{ padding: hasResults ? "clamp(12px,2vw,20px) clamp(12px,3vw,24px)" : "clamp(24px,5vw,60px) clamp(12px,3vw,24px) clamp(20px,4vw,40px)", maxWidth: 860, margin: "0 auto", transition: "padding 0.4s ease" }}>

          {/* ── Hero (visible when no results) ── */}
          {!hasResults && (
            <div className="fade-in-up" style={{ textAlign: "center", marginBottom: 40 }}>
              <div style={{ width: 72, height: 72, borderRadius: 22, background: "linear-gradient(135deg, #7c3aed, #6366f1, #2563eb)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", boxShadow: "0 0 40px rgba(124,58,237,0.4)" }}>
                <Sparkles size={32} color="#fff" />
              </div>
              <h1 className="font-display" style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, letterSpacing: "-0.02em" }}>
                AI <span className="gradient-text-snap">Resource Finder</span>
              </h1>
              <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
                Cari video, artikel, jurnal, dan kode dari seluruh web secara real-time.
              </p>
            </div>
          )}

          {/* ── Search Bar ── */}
          <div ref={dropdownRef} style={{ position: "relative", marginBottom: hasResults ? 16 : 32 }}>
            <div style={{
              display: "flex", alignItems: "center",
              background: "var(--bg-card)",
              border: `1px solid ${showDropdown || loading ? "var(--border-purple)" : "var(--border-2)"}`,
              borderRadius: showDropdown && (recent.length > 0) && !hasResults ? "16px 16px 0 0" : 16,
              padding: "0 14px",
              height: 52,
              gap: 10,
              transition: "border-color 0.2s, box-shadow 0.2s",
              boxShadow: showDropdown || loading ? "0 0 0 3px rgba(139,92,246,0.12)" : "none",
            }}>
              {loading
                ? <Loader2 size={18} style={{ color: "var(--purple-400)", animation: "spin 1s linear infinite", flexShrink: 0 }} />
                : <Search size={18} style={{ color: "var(--text-faint)", flexShrink: 0 }} />
              }
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setShowDropdown(true); }}
                onKeyDown={handleKey}
                onFocus={() => setShowDropdown(true)}
                placeholder="Cari topik, tugas, jurnal, tutorial..."
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none",
                  color: "var(--text-primary)", fontSize: 14, fontFamily: "inherit",
                }}
              />
              {query && (
                <button onClick={clearQuery} style={{ background: "none", border: "none", padding: 4, cursor: "pointer", color: "var(--text-faint)", display: "flex", alignItems: "center" }}>
                  <X size={16} />
                </button>
              )}
              <button
                onClick={() => doSearch()}
                disabled={!query.trim() || loading}
                style={{
                  padding: "6px 16px", borderRadius: 10, height: 36,
                  background: query.trim() ? "linear-gradient(135deg, #7c3aed, #6366f1)" : "rgba(255,255,255,0.06)",
                  color: query.trim() ? "#fff" : "var(--text-faint)",
                  border: "none", fontWeight: 700, fontSize: 12,
                  cursor: query.trim() && !loading ? "pointer" : "not-allowed",
                  transition: "all 0.2s", flexShrink: 0,
                  boxShadow: query.trim() ? "0 0 20px rgba(124,58,237,0.4)" : "none",
                }}
              >
                Cari
              </button>
            </div>

            {/* ── Recent / Suggestion Dropdown ── */}
            {showDropdown && !hasResults && recent.length > 0 && (
              <div className="fade-in-up" style={{
                position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
                background: "var(--bg-card)", border: "1px solid var(--border-purple)",
                borderTop: "none", borderRadius: "0 0 16px 16px",
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                overflow: "hidden",
              }}>
                <div style={{ padding: "8px 14px 4px", fontSize: 10, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.08em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 5 }}>
                  <Clock size={10} /> Pencarian Terbaru
                </div>
                {recent.map((r, i) => (
                  <button key={i} onClick={() => { setQuery(r); doSearch(r); }}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 14px", background: "none", border: "none",
                      color: "var(--text-secondary)", fontSize: 13, cursor: "pointer",
                      textAlign: "left", transition: "background 0.12s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    <Clock size={13} style={{ color: "var(--text-faint)", flexShrink: 0 }} />
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Quick Topics (shown when no results) ── */}
          {!hasResults && (
            <div className="fade-in-up" style={{ animationDelay: "0.1s" }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10, display: "flex", alignItems: "center", gap: 5 }}>
                <TrendingUp size={11} /> Populer
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Machine Learning", "React Tutorial", "Struktur Data", "Algoritma Sorting", "Deep Learning", "Next.js", "SQL Query", "Basis Data"].map((t, i) => (
                  <button key={i} onClick={() => { setQuery(t); doSearch(t); }}
                    style={{
                      padding: "6px 13px", borderRadius: 999, fontSize: 12, fontWeight: 500,
                      background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)",
                      color: "var(--text-secondary)", cursor: "pointer", transition: "all 0.15s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,0.12)"; e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"; e.currentTarget.style.color = "var(--purple-400)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "var(--border-1)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Loading Skeleton ── */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="shimmer" style={{ borderRadius: 14, height: 88, animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          )}

          {/* ── Results ── */}
          {hasResults && !loading && (
            <div className="fade-in-up">
              {/* Stats + Filter bar */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
                  {totalCount > 0 ? `${totalCount} hasil untuk ` : ""}
                  <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>"{query}"</span>
                </p>

                {/* Filter chips */}
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  {filters.map(f => {
                    const count = f === "all" ? results.length : results.filter(r => r.type === f).length;
                    if (f !== "all" && count === 0) return null;
                    return (
                      <button key={f} onClick={() => setActiveFilter(f)}
                        style={{
                          padding: "4px 11px", borderRadius: 999, fontSize: 11, fontWeight: 600,
                          border: `1px solid ${activeFilter === f ? "rgba(139,92,246,0.4)" : "var(--border-1)"}`,
                          background: activeFilter === f ? "rgba(139,92,246,0.14)" : "transparent",
                          color: activeFilter === f ? "var(--purple-400)" : "var(--text-muted)",
                          cursor: "pointer", transition: "all 0.15s", textTransform: "capitalize",
                        }}
                      >
                        {f === "all" ? "Semua" : f} {count > 0 && f !== "all" ? `(${count})` : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Result cards */}
              {filteredResults.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-faint)" }}>
                  <Globe size={32} style={{ margin: "0 auto 12px", opacity: 0.4 }} />
                  <p style={{ fontSize: 14 }}>Tidak ada hasil untuk filter ini.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {filteredResults.map((r, i) => {
                    const cfg = TYPE_CONFIG[r.type] || TYPE_CONFIG.web;
                    const Icon = cfg.Icon;
                    return (
                      <a key={i} href={r.url} target="_blank" rel="noreferrer noopener"
                        className="fade-in-up"
                        style={{
                          display: "flex", alignItems: "flex-start", gap: 13,
                          padding: "14px 16px", borderRadius: 14,
                          background: "var(--bg-card)", border: "1px solid var(--border-1)",
                          textDecoration: "none", transition: "all 0.18s",
                          animationDelay: `${i * 0.04}s`,
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.borderColor = "var(--border-2)";
                          e.currentTarget.style.background = "var(--bg-card-2)";
                          e.currentTarget.style.transform = "translateX(2px)";
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.borderColor = "var(--border-1)";
                          e.currentTarget.style.background = "var(--bg-card)";
                          e.currentTarget.style.transform = "none";
                        }}
                      >
                        {/* Thumbnail (video) or Favicon/Icon */}
                        {r.type === 'video' && r.thumbnail ? (
                          <div style={{ flexShrink: 0, width: 96, height: 54, borderRadius: 8, overflow: 'hidden', position: 'relative', background: 'rgba(0,0,0,0.3)' }}>
                            <img src={r.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={e => { e.currentTarget.parentElement.style.display = 'none'; }} />
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="9" height="10" viewBox="0 0 9 10" fill="#e11d48"><polygon points="0,0 9,5 0,10" /></svg>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 38, height: 38, borderRadius: 10, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${cfg.color}22`, position: 'relative' }}>
                              {r.favicon ? (
                                <img src={r.favicon} alt="" width={18} height={18} style={{ borderRadius: 3 }}
                                  onError={e => { e.currentTarget.style.display = 'none'; }} />
                              ) : null}
                              <Icon size={16} color={cfg.color} style={{ display: r.favicon ? 'none' : 'block' }} />
                            </div>
                          </div>
                        )}

                        {/* Content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {/* Source + type badge */}
                          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                            <span style={{ fontSize: 11, color: "var(--text-faint)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {r.source}
                            </span>
                            <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", padding: "2px 6px", borderRadius: 999, background: cfg.bg, color: cfg.color }}>
                              {cfg.label}
                            </span>
                          </div>
                          {/* Title */}
                          <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 4, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {r.title}
                          </p>
                          {/* Description */}
                          {r.description && (
                            <p style={{ fontSize: 12, color: "var(--text-muted)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.5 }}>
                              {r.description}
                            </p>
                          )}
                        </div>

                        {/* Arrow */}
                        <ExternalLink size={14} style={{ color: "var(--text-faint)", flexShrink: 0, marginTop: 3 }} />
                      </a>
                    );
                  })}
                </div>
              )}

              {/* ── Related Searches ── */}
              {related.length > 0 && (
                <div style={{ marginTop: 24, padding: "18px 20px", borderRadius: 14, background: "var(--bg-card)", border: "1px solid var(--border-1)" }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-faint)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12, display: "flex", alignItems: "center", gap: 5 }}>
                    <TrendingUp size={11} /> Pencarian Terkait
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {related.map((r, i) => (
                      <button key={i} onClick={() => { setQuery(r); doSearch(r); }}
                        style={{
                          display: "flex", alignItems: "center", gap: 5,
                          padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 500,
                          background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-1)",
                          color: "var(--text-secondary)", cursor: "pointer", transition: "all 0.15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = "rgba(139,92,246,0.12)"; e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"; e.currentTarget.style.color = "var(--purple-400)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "var(--border-1)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                      >
                        <Search size={10} />
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── No results at all ── */}
              {results.length === 0 && (
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                    <Search size={22} style={{ color: "var(--text-faint)" }} />
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Tidak ada hasil ditemukan</p>
                  <p style={{ fontSize: 13, color: "var(--text-faint)" }}>Coba kata kunci yang berbeda atau lebih umum.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
