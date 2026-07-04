"use client";

import React, { useState, useEffect } from "react";
import { Play, ArrowLeft, Terminal, Send, CheckCircle2, AlertTriangle, Cpu, Globe } from "lucide-react";
import Link from "next/link";

const API_GROUPS = [
  {
    name: "🔑 1. Authentication & Sesi Pengguna",
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/login",
        desc: "Bypass OTP verifikasi untuk arwin@tester.com, selain itu mengirim OTP ke email.",
        bodyTemplate: { email: "arwin@tester.com", password: "password123" }
      },
      {
        method: "POST",
        path: "/api/auth/register",
        desc: "Mendaftarkan pengguna baru dan mengirim kode verifikasi OTP ke email.",
        bodyTemplate: { name: "Arwin Tester", email: "arwin@tester.com", password: "password123", nim: "241110999", faculty: "Fakultas Teknik" }
      },
      {
        method: "POST",
        path: "/api/auth/verify",
        desc: "Memverifikasi kode OTP email untuk mengaktifkan akun pengguna.",
        bodyTemplate: { email: "arwin@tester.com", code: "123456" }
      },
      {
        method: "GET",
        path: "/api/auth/me",
        desc: "Mengambil data profil pengguna yang sedang login berdasarkan cookie sesi JWT."
      },
      {
        method: "POST",
        path: "/api/auth/logout",
        desc: "Menghapus cookie sesi JWT untuk keluar dari sistem."
      }
    ]
  },
  {
    name: "👤 2. Pengaturan Profil",
    endpoints: [
      {
        method: "POST",
        path: "/api/user/update",
        desc: "Memperbarui info profil pengguna (Nama, NIM, Fakultas, atau Foto Avatar).",
        bodyTemplate: { name: "Arwin Tester", nim: "241110999", faculty: "Fakultas Teknik Baru", avatar: "/avatars/avatar1.png" }
      }
    ]
  },
  {
    name: "📚 3. Pembelajaran & Produktivitas AI",
    endpoints: [
      {
        method: "POST",
        path: "/api/learning/activity",
        desc: "Mencatat aktivitas belajar harian untuk melacak streak belajar beruntun."
      },
      {
        method: "GET",
        path: "/api/learning/roadmap",
        desc: "Mengambil daftar roadmap pembelajaran mandiri yang sedang aktif."
      },
      {
        method: "POST",
        path: "/api/learning/roadmap",
        desc: "Membuat roadmap belajar harian baru menggunakan Gemini AI.",
        bodyTemplate: { topic: "Belajar Python Dasar", examDate: "2026-07-15" }
      },
      {
        method: "GET",
        path: "/api/learning/schedule",
        desc: "Mengambil jadwal tugas dan rencana belajar untuk hari ini."
      },
      {
        method: "GET",
        path: "/api/learning/flashcards",
        desc: "Mengambil seluruh daftar kartu hafalan (flashcards) pengguna."
      },
      {
        method: "POST",
        path: "/api/learning/flashcards",
        desc: "Mengekstrak glosarium penting dari dokumen/catatan menjadi flashcard via AI.",
        bodyTemplate: { content: "Next.js adalah framework React untuk produksi. Zustand adalah library state management." }
      },
      {
        method: "GET",
        path: "/api/learning/audio-notes",
        desc: "Mengambil seluruh transkrip rekaman suara kuliah dosen."
      },
      {
        method: "POST",
        path: "/api/learning/audio-notes",
        desc: "Menyimpan catatan transkripsi suara kuliah beserta rangkuman AI.",
        bodyTemplate: { title: "Kuliah Kecerdasan Buatan", rawTranscript: "Hari ini kita membahas agen cerdas...", aiSummary: "Ringkasan kuliah AI: Membahas definisi agen cerdas." }
      }
    ]
  },
  {
    name: "📁 4. Rencana Proyek Akademik",
    endpoints: [
      {
        method: "GET",
        path: "/api/planner",
        desc: "Mengambil semua daftar proyek akademik (seperti Skripsi/Makalah) milik pengguna."
      },
      {
        method: "POST",
        path: "/api/planner",
        desc: "Membuat rencana proyek akademik baru dengan subtugas terstruktur dari AI.",
        bodyTemplate: { title: "Makalah Machine Learning", description: "Membuat klasifikasi kepuasan belajar mahasiswa." }
      },
      {
        method: "POST",
        path: "/api/planner/steps",
        desc: "Mengupdate status kelengkapan/penyelesaian suatu langkah proyek akademik.",
        bodyTemplate: { stepId: 1, isCompleted: true }
      }
    ]
  },
  {
    name: "💰 5. Smart Economy & Dompet Keuangan",
    endpoints: [
      {
        method: "GET",
        path: "/api/economy/user",
        desc: "Mengambil informasi saldo uang jajan, anggaran bulanan, dan batas harian."
      },
      {
        method: "POST",
        path: "/api/economy/user",
        desc: "Memperbarui pengaturan budget bulanan dan batas aman pengeluaran harian.",
        bodyTemplate: { monthlyBudget: 1500000, dailyLimit: 50000, balance: 200000 }
      },
      {
        method: "GET",
        path: "/api/economy/expenses",
        desc: "Mengambil seluruh riwayat pengeluaran keuangan pengguna."
      },
      {
        method: "POST",
        path: "/api/economy/expenses",
        desc: "Mencatat pengeluaran. Mendukung input bahasa alami (NLP) (misal: 'beli kopi 15k').",
        bodyTemplate: { amount: 15000, category: "Makanan", description: "Beli kopi susu", isNlp: false }
      },
      {
        method: "GET",
        path: "/api/economy/analytics",
        desc: "Mengambil statistik pengeluaran mingguan, analisis sentimen, dan deteksi anomali."
      },
      {
        method: "GET",
        path: "/api/economy/goals",
        desc: "Mengambil daftar target tabungan (saving goals) barang impian."
      },
      {
        method: "POST",
        path: "/api/economy/goals",
        desc: "Menambahkan target tabungan baru.",
        bodyTemplate: { title: "Beli Laptop Baru", targetAmount: 8000000, deadline: "2026-12-31" }
      },
      {
        method: "GET",
        path: "/api/economy/subscriptions",
        desc: "Mengambil daftar tagihan berlangganan rutin pengguna."
      },
      {
        method: "POST",
        path: "/api/economy/subscriptions",
        desc: "Menambahkan tagihan bulanan baru.",
        bodyTemplate: { name: "Spotify Premium", amount: 55000, billingCycle: "monthly", nextBillingDate: "2026-07-28" }
      },
      {
        method: "GET",
        path: "/api/economy/report",
        desc: "Menggunakan AI untuk menghasilkan narasi kesehatan finansial mingguan."
      },
      {
        method: "POST",
        path: "/api/economy/rewards",
        desc: "Mengelola saldo SNAP Coins pengguna setelah melakukan aktivitas produktif.",
        bodyTemplate: { actionType: "QUIZ_COMPLETED", coinsDelta: 15 }
      }
    ]
  },
  {
    name: "⏱️ 6. Focus Timer & Virtual AI Companion",
    endpoints: [
      {
        method: "POST",
        path: "/api/focus/companion",
        desc: "Mengirim sinyal sesi fokus belajar ke asisten virtual untuk mendapatkan umpan balik real-time.",
        bodyTemplate: { focus_mode_type: "study", current_task: "Mengerjakan bab 2 skripsi", session_state: "START", elapsed_time: 0, distraction_count: 0, modelId: "gemini" }
      },
      {
        method: "GET",
        path: "/api/focus/complete",
        desc: "Mengambil status riwayat fokus belajar dan sisa daftar tugas pending."
      },
      {
        method: "POST",
        path: "/api/focus/complete",
        desc: "Menyimpan sesi fokus yang selesai ke database untuk mengklaim SNAP Coins.",
        bodyTemplate: { coinsEarned: 25, modeType: "Pomodoro", taskName: "Belajar React Hooks", durationSeconds: 1500, distractionCount: 1, associatedTaskId: "schedule-1" }
      }
    ]
  },
  {
    name: "🤖 7. Utilitas AI & Pencarian Global",
    endpoints: [
      {
        method: "POST",
        path: "/api/generate",
        desc: "Endpoint AI multi-fungsi untuk merangkum dokumen, mengoptimasi tulisan, atau menerangkan materi.",
        bodyTemplate: { action: "explain", text: "Teorema Bayes adalah rumus matematika untuk menghitung probabilitas bersyarat.", option: "SD" }
      },
      {
        method: "POST",
        path: "/api/chat",
        desc: "Mengirim obrolan interaktif ke asisten belajar AI Study Buddy.",
        bodyTemplate: { messages: [{ role: "user", content: "Halo, jelaskan perbedaan SQL dan NoSQL!" }], modelId: "gemini" }
      },
      {
        method: "POST",
        path: "/api/romanize",
        desc: "Mengubah aksara asing (Hanzi Mandarin, Hangul Korea, Jepang Kana) ke ejaan latin latin.",
        bodyTemplate: { text: "你好", type: "pinyin" }
      },
      {
        method: "GET",
        path: "/api/search",
        desc: "Mesin pencarian akademik terintegrasi (Bing, YouTube, Wikipedia) bebas iklan.",
        queryTemplate: "?q=konsep+dasar+machine+learning"
      }
    ]
  },
  {
    name: "🎵 8. Integrasi Spotify",
    endpoints: [
      {
        method: "GET",
        path: "/api/spotify/login",
        desc: "Menginisiasi alur OAuth Spotify (mengarahkan pengguna untuk login akun Spotify)."
      },
      {
        method: "GET",
        path: "/api/spotify/now-playing",
        desc: "Mengecek informasi lagu Spotify yang sedang diputar di akun pengguna secara real-time."
      },
      {
        method: "POST",
        path: "/api/spotify/refresh",
        desc: "Memperbarui token akses Spotify yang kedaluwarsa via refresh token di sisi backend."
      }
    ]
  }
];

export default function SwaggerPage() {
  const [activeGroup, setActiveGroup] = useState(0);
  const [expandedEndpoint, setExpandedEndpoint] = useState(null);
  const [requestBodies, setRequestBodies] = useState({});
  const [queryParams, setQueryParams] = useState({});
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState({});

  useEffect(() => {
    // Initialize request body templates
    const bodies = {};
    const queries = {};
    API_GROUPS.forEach(group => {
      group.endpoints.forEach(ep => {
        const key = `${ep.method}-${ep.path}`;
        if (ep.bodyTemplate) {
          bodies[key] = JSON.stringify(ep.bodyTemplate, null, 2);
        }
        if (ep.queryTemplate) {
          queries[key] = ep.queryTemplate;
        }
      });
    });
    setRequestBodies(bodies);
    setQueryParams(queries);
  }, []);

  const handleExecute = async (ep) => {
    const key = `${ep.method}-${ep.path}`;
    setLoading(prev => ({ ...prev, [key]: true }));
    setResponses(prev => ({ ...prev, [key]: null }));

    try {
      let url = ep.path;
      if (ep.method === "GET" && queryParams[key]) {
        url += queryParams[key];
      }

      const options = {
        method: ep.method,
        headers: {
          "Content-Type": "application/json",
        }
      };

      if (ep.method === "POST" && requestBodies[key]) {
        options.body = requestBodies[key];
      }

      const startTime = Date.now();
      const res = await fetch(url, options);
      const duration = Date.now() - startTime;

      let data;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      setResponses(prev => ({
        ...prev,
        [key]: {
          status: res.status,
          statusText: res.statusText,
          duration: `${duration}ms`,
          body: data
        }
      }));
    } catch (err) {
      setResponses(prev => ({
        ...prev,
        [key]: {
          status: "Error",
          statusText: "Network Failure",
          duration: "N/A",
          body: { error: err.message || "Failed to fetch" }
        }
      }));
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-deep)",
      color: "var(--text-main)",
      fontFamily: "var(--font-main)"
    }}>
      {/* Background Gradients */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", left: "-10%", width: "50vw", height: "50vw", background: "var(--grad-purple)", filter: "blur(200px)", opacity: 0.05 }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: "50vw", height: "50vw", background: "var(--grad-emerald)", filter: "blur(200px)", opacity: 0.05 }} />
      </div>

      <div style={{ position: "relative", zIndex: 1, maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" }}>
          <div>
            <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--text-muted)", fontSize: "14px", textDecoration: "none", marginBottom: "16px" }} className="hover:text-white">
              <ArrowLeft size={16} /> Kembali ke Dashboard
            </Link>
            <h1 style={{ fontSize: "36px", fontWeight: 800, color: "#fff", display: "flex", alignItems: "center", gap: "12px" }}>
              <Terminal size={32} className="text-emerald-400" /> SNAP API Sandbox & Playground
            </h1>
            <p style={{ color: "var(--text-muted)", marginTop: "8px" }}>
              Halaman pengujian interaktif REST API secara langsung. Anda dapat melakukan *Try It Out* untuk melihat respons langsung dari database Supabase.
            </p>
          </div>
          <div style={{
            background: "rgba(16, 185, 129, 0.1)",
            border: "1px solid rgba(16, 185, 129, 0.2)",
            borderRadius: "16px",
            padding: "16px",
            fontSize: "13px",
            maxWidth: "300px"
          }}>
            <h3 style={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <CheckCircle2 size={16} /> Kredensial Bypass Verifikasi
            </h3>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", lineHeight: "1.5" }}>
              Gunakan email <strong>arwin@tester.com</strong> dan password <strong>password123</strong> untuk login cepat tanpa verifikasi OTP email!
            </p>
          </div>
        </div>

        {/* Tab Selector & API Accordion Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "32px" }}>
          
          {/* Navigation Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--text-faint)", letterSpacing: "0.1em", textTransform: "uppercase", paddingLeft: "12px", marginBottom: "8px" }}>
              Kategori API
            </div>
            {API_GROUPS.map((group, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveGroup(idx);
                  setExpandedEndpoint(null);
                }}
                style={{
                  textAlign: "left",
                  padding: "14px 16px",
                  borderRadius: "16px",
                  border: "1px solid",
                  borderColor: activeGroup === idx ? "rgba(16, 185, 129, 0.3)" : "rgba(255, 255, 255, 0.03)",
                  background: activeGroup === idx ? "rgba(16, 185, 129, 0.08)" : "rgba(0, 0, 0, 0.2)",
                  color: activeGroup === idx ? "#10b981" : "var(--text-muted)",
                  fontWeight: activeGroup === idx ? 700 : 500,
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                className="hover:border-emerald-500/20 hover:text-white"
              >
                {group.name}
              </button>
            ))}
          </div>

          {/* Endpoints List */}
          <div>
            <div style={{
              background: "rgba(0, 0, 0, 0.2)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "24px",
              padding: "24px"
            }}>
              <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#fff", marginBottom: "20px", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "12px" }}>
                {API_GROUPS[activeGroup].name}
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {API_GROUPS[activeGroup].endpoints.map((ep, epIdx) => {
                  const key = `${ep.method}-${ep.path}`;
                  const isExpanded = expandedEndpoint === key;
                  const isPost = ep.method === "POST";
                  const isDelete = ep.method === "DELETE";

                  let badgeColorClass = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                  if (isPost) badgeColorClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                  if (isDelete) badgeColorClass = "bg-rose-500/10 text-rose-400 border-rose-500/20";

                  return (
                    <div
                      key={epIdx}
                      style={{
                        border: "1px solid",
                        borderColor: isExpanded ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.04)",
                        borderRadius: "16px",
                        overflow: "hidden",
                        background: isExpanded ? "rgba(255,255,255,0.01)" : "rgba(0,0,0,0.15)",
                        transition: "all 0.2s"
                      }}
                    >
                      {/* Accordion Trigger Header */}
                      <button
                        onClick={() => setExpandedEndpoint(isExpanded ? null : key)}
                        style={{
                          width: "100%",
                          display: "flex",
                          alignItems: "center",
                          gap: "16px",
                          padding: "16px 20px",
                          background: "transparent",
                          border: "none",
                          cursor: "pointer",
                          textAlign: "left"
                        }}
                      >
                        <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${badgeColorClass}`} style={{ minWidth: "70px", textAlign: "center" }}>
                          {ep.method}
                        </span>
                        <span style={{ fontFamily: "monospace", fontSize: "14px", fontWeight: 700, color: "#fff", flex: 1 }}>
                          {ep.path}
                        </span>
                        <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                          {ep.desc}
                        </span>
                      </button>

                      {/* Expanded Section */}
                      {isExpanded && (
                        <div style={{
                          padding: "20px",
                          borderTop: "1px solid rgba(255,255,255,0.05)",
                          background: "rgba(0,0,0,0.2)"
                        }}>
                          
                          {/* Request Inputs */}
                          <div style={{ display: "grid", gridTemplateColumns: isPost || ep.queryTemplate ? "1fr 1fr" : "1fr", gap: "20px" }}>
                            
                            {/* Left Side: Try It Out Inputs */}
                            <div>
                              <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#fff", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                                <Play size={12} className="text-emerald-400" /> Parameter Permintaan
                              </h4>
                              
                              {/* GET Query Parameter Input */}
                              {ep.method === "GET" && ep.queryTemplate && (
                                <div style={{ marginBottom: "16px" }}>
                                  <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "6px" }}>Query String</label>
                                  <input
                                    type="text"
                                    value={queryParams[key] || ""}
                                    onChange={(e) => setQueryParams({ ...queryParams, [key]: e.target.value })}
                                    style={{
                                      width: "100%",
                                      padding: "10px 14px",
                                      background: "rgba(0,0,0,0.3)",
                                      border: "1px solid rgba(255,255,255,0.1)",
                                      borderRadius: "8px",
                                      color: "#fff",
                                      fontSize: "13px",
                                      fontFamily: "monospace"
                                    }}
                                  />
                                </div>
                              )}

                              {/* POST Request Body Input */}
                              {isPost && requestBodies[key] !== undefined && (
                                <div style={{ marginBottom: "16px" }}>
                                  <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "6px" }}>JSON Request Body</label>
                                  <textarea
                                    value={requestBodies[key]}
                                    onChange={(e) => setRequestBodies({ ...requestBodies, [key]: e.target.value })}
                                    rows={6}
                                    style={{
                                      width: "100%",
                                      padding: "12px",
                                      background: "rgba(0,0,0,0.3)",
                                      border: "1px solid rgba(255,255,255,0.1)",
                                      borderRadius: "8px",
                                      color: "#10b981",
                                      fontSize: "13px",
                                      fontFamily: "monospace",
                                      resize: "vertical"
                                    }}
                                  />
                                </div>
                              )}

                              <button
                                onClick={() => handleExecute(ep)}
                                disabled={loading[key]}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  padding: "10px 20px",
                                  background: "#10b981",
                                  color: "#fff",
                                  border: "none",
                                  borderRadius: "10px",
                                  fontSize: "13px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  opacity: loading[key] ? 0.6 : 1,
                                  transition: "all 0.2s"
                                }}
                                className="hover:bg-emerald-600"
                              >
                                <Send size={14} /> {loading[key] ? "Mengirim..." : "Kirim Request (Try it out)"}
                              </button>
                            </div>

                            {/* Right Side: Response Output */}
                            <div style={{ display: "flex", flexDirection: "column" }}>
                              <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#fff", marginBottom: "8px" }}>
                                Server Response
                              </h4>

                              <div style={{
                                flex: 1,
                                background: "#050505",
                                border: "1px solid rgba(255,255,255,0.08)",
                                borderRadius: "12px",
                                padding: "14px",
                                fontFamily: "monospace",
                                fontSize: "12px",
                                minHeight: "180px",
                                display: "flex",
                                flexDirection: "column",
                                overflowX: "auto"
                              }}>
                                {responses[key] ? (
                                  <>
                                    <div style={{ display: "flex", gap: "16px", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "8px", marginBottom: "12px", color: "var(--text-muted)" }}>
                                      <span>Status: <strong style={{ color: responses[key].status >= 400 ? "#f43f5e" : "#10b981" }}>{responses[key].status} {responses[key].statusText}</strong></span>
                                      <span>Waktu: <strong>{responses[key].duration}</strong></span>
                                    </div>
                                    <pre style={{ margin: 0, color: "#a7f3d0", flex: 1, whiteSpace: "pre-wrap" }}>
                                      {JSON.stringify(responses[key].body, null, 2)}
                                    </pre>
                                  </>
                                ) : (
                                  <div style={{ margin: "auto", color: "var(--text-faint)", textAlign: "center" }}>
                                    {loading[key] ? (
                                      <span>Memproses data dari PostgreSQL Supabase...</span>
                                    ) : (
                                      <span>Klik tombol &quot;Kirim Request&quot; untuk menguji endpoint secara langsung.</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                          </div>

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
