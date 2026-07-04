"use client";

import React, { useState, useEffect } from "react";
import { Lock, ChevronDown, ChevronUp, ArrowLeft, Check, Copy } from "lucide-react";
import Link from "next/link";

const API_GROUPS = [
  {
    name: "auth",
    description: "Authentication & User Sesi Management",
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/login",
        desc: "Mengautentikasi pengguna. Khusus akun arwin@tester.com akan langsung masuk tanpa verifikasi OTP email.",
        bodyTemplate: { email: "arwin@tester.com", password: "password123" }
      },
      {
        method: "POST",
        path: "/api/auth/register",
        desc: "Mendaftarkan pengguna baru dan mengirim kode verifikasi OTP ke alamat email.",
        bodyTemplate: { name: "Arwin Tester", email: "arwin@tester.com", password: "password123", nim: "241110999", faculty: "Fakultas Teknik" }
      },
      {
        method: "POST",
        path: "/api/auth/verify",
        desc: "Memverifikasi kode OTP untuk mengaktifkan akun pengguna baru.",
        bodyTemplate: { email: "arwin@tester.com", code: "123456" }
      },
      {
        method: "GET",
        path: "/api/auth/me",
        desc: "Mengambil data profil pengguna yang sedang login berdasarkan token JWT."
      },
      {
        method: "POST",
        path: "/api/auth/logout",
        desc: "Menghapus sesi cookie JWT pengguna."
      }
    ]
  },
  {
    name: "user",
    description: "User Profile Management",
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
    name: "learning",
    description: "Modul Akademik & Fitur Cerdas Pembelajaran AI",
    endpoints: [
      {
        method: "POST",
        path: "/api/learning/activity",
        desc: "Mencatat keaktifan belajar harian untuk melacak streak belajar beruntun."
      },
      {
        method: "GET",
        path: "/api/learning/roadmap",
        desc: "Mengambil seluruh daftar roadmap pembelajaran mandiri yang dimiliki."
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
        desc: "Mengambil seluruh riwayat transkrip & terjemahan catatan belajar (AI Translator)."
      },
      {
        method: "POST",
        path: "/api/learning/audio-notes",
        desc: "Menyimpan riwayat baru catatan penerjemahan (AI Translator) dan transkripsi suara kuliah beserta ringkasan AI.",
        bodyTemplate: { title: "Hasil Terjemahan & Catatan", rawTranscript: "Hari ini kita membahas AI...", aiSummary: "Ringkasan: Membahas AI." }
      }
    ]
  },
  {
    name: "planner",
    description: "Academic Project & Steps Planner",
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
    name: "economy",
    description: "Smart Economy, Expenses, & Saving Goals",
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
    name: "focus",
    description: "Focus Sessions & Virtual AI Companions",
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
    name: "ai-search",
    description: "General AI generation and search APIs",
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
    name: "spotify",
    description: "Spotify integration & state APIs",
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
  const [expandedGroups, setExpandedGroups] = useState({
    auth: true,
    user: true,
    learning: true,
    planner: true,
    economy: true,
    focus: true,
    "ai-search": true,
    spotify: true
  });
  const [expandedEndpoint, setExpandedEndpoint] = useState(null);
  const [requestBodies, setRequestBodies] = useState({});
  const [queryParams, setQueryParams] = useState({});
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState({});
  const [tryItOutMode, setTryItOutMode] = useState({});
  const [isCopied, setIsCopied] = useState({});

  useEffect(() => {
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

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setIsCopied(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setIsCopied(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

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
      background: "#ffffff",
      color: "#3b4151",
      fontFamily: "sans-serif",
      minHeight: "100vh",
      height: "100vh",
      overflowY: "auto",
      padding: "20px",
      boxSizing: "border-box"
    }}>
      {/* Back button */}
      <div style={{ maxWidth: "1140px", margin: "0 auto 20px auto" }}>
        <Link href="/dashboard" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          color: "#4990e2",
          textDecoration: "none",
          fontSize: "14px",
          fontWeight: 600
        }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div style={{ maxWidth: "1140px", margin: "0 auto" }}>
        
        {/* Swagger Header Section */}
        <div style={{ marginBottom: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h1 style={{ fontSize: "40px", fontWeight: 700, color: "#3b4151", margin: 0 }}>
              Swagger SNAP API Docs
            </h1>
            <span style={{
              background: "#7d8492",
              color: "#fff",
              fontSize: "12px",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "20px"
            }}>
              1.0.0
            </span>
            <span style={{
              background: "#89bf04",
              color: "#fff",
              fontSize: "10px",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "4px"
            }}>
              OAS3
            </span>
          </div>

          <p style={{
            fontSize: "14px",
            lineHeight: "1.6",
            color: "#3b4151",
            marginTop: "15px",
            maxWidth: "800px"
          }}>
            Ini adalah dokumentasi interaktif API resmi untuk ekosistem **Smart Navigation And Productivity (SNAP)** berbasis Next.js Route Handlers dan Prisma ORM.
          </p>


          {/* Servers Selection */}
          <div style={{
            marginTop: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "15px",
            borderBottom: "1px solid #e8e8e8",
            paddingBottom: "30px"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700 }}>Servers</span>
              <select style={{
                padding: "8px 30px 8px 10px",
                fontSize: "13px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                background: "#fff"
              }}>
                <option>https://snap.vownverse.com/api</option>
                <option>http://localhost:3000/api</option>
              </select>
            </div>

            <button style={{
              border: "2px solid #49cc90",
              background: "transparent",
              color: "#49cc90",
              padding: "6px 20px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}>
              Authorize <Lock size={14} />
            </button>
          </div>
        </div>

        {/* API Categories & Operations */}
        <div>
          {API_GROUPS.map((group, groupIdx) => {
            const isGroupExpanded = expandedGroups[group.name];

            return (
              <div key={groupIdx} style={{ marginBottom: "25px", borderBottom: "1px solid #e8e8e8", paddingBottom: "15px" }}>
                
                {/* Group Tag Header */}
                <div
                  onClick={() => toggleGroup(group.name)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px",
                    cursor: "pointer",
                    padding: "10px 0"
                  }}
                >
                  <h2 style={{
                    fontSize: "24px",
                    fontWeight: 700,
                    color: "#3b4151",
                    margin: 0,
                    fontFamily: "monospace"
                  }}>
                    {group.name}
                  </h2>
                  <span style={{ fontSize: "14px", color: "#3b4151", flex: 1 }}>
                    {group.description}
                  </span>
                  {isGroupExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>

                {/* Operations */}
                {isGroupExpanded && (
                  <div style={{ marginTop: "15px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    {group.endpoints.map((ep, epIdx) => {
                      const key = `${ep.method}-${ep.path}`;
                      const isEpExpanded = expandedEndpoint === key;

                      // Official colors
                      let methodColor = "#4990e2";
                      let containerBg = "#ebf3fc";
                      let borderColor = "#4990e2";

                      if (ep.method === "POST") {
                        methodColor = "#49cc90";
                        containerBg = "#e8f6f0";
                        borderColor = "#49cc90";
                      } else if (ep.method === "DELETE") {
                        methodColor = "#f93e3e";
                        containerBg = "#fae7e7";
                        borderColor = "#f93e3e";
                      }

                      return (
                        <div
                          key={epIdx}
                          style={{
                            border: `1px solid ${borderColor}`,
                            borderRadius: "4px",
                            background: isEpExpanded ? containerBg : "transparent",
                            overflow: "hidden",
                            transition: "all 0.15s"
                          }}
                        >
                          {/* Header Bar */}
                          <div
                            onClick={() => setExpandedEndpoint(isEpExpanded ? null : key)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              padding: "8px 14px",
                              cursor: "pointer",
                              background: containerBg
                            }}
                          >
                            <span style={{
                              background: methodColor,
                              color: "#fff",
                              fontSize: "12px",
                              fontWeight: 700,
                              minWidth: "80px",
                              textAlign: "center",
                              padding: "6px 0",
                              borderRadius: "3px",
                              marginRight: "15px",
                              display: "inline-block"
                            }}>
                              {ep.method}
                            </span>
                            
                            <span style={{
                              fontFamily: "monospace",
                              fontSize: "14px",
                              fontWeight: 700,
                              color: "#3b4151",
                              marginRight: "20px"
                            }}>
                              {ep.path}
                            </span>

                            <span style={{
                              fontSize: "13px",
                              color: "#3b4151",
                              flex: 1
                            }}>
                              {ep.desc}
                            </span>

                            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#555" }}>
                              <Lock size={14} />
                              {isEpExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </div>
                          </div>

                          {/* Detail Expanded Content */}
                          {isEpExpanded && (
                            <div style={{
                              padding: "20px",
                              background: "#ffffff",
                              borderTop: `1px solid ${borderColor}`
                            }}>
                              
                              {/* Request Params Action Title */}
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                                <h3 style={{ fontSize: "14px", fontWeight: 700, margin: 0 }}>Parameters</h3>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTryItOutMode(prev => ({ ...prev, [key]: !prev[key] }));
                                  }}
                                  style={{
                                    border: "1px solid #547f8e",
                                    color: "#547f8e",
                                    background: "#fff",
                                    padding: "4px 15px",
                                    borderRadius: "4px",
                                    fontSize: "12px",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                  }}
                                >
                                  {tryItOutMode[key] ? "Cancel" : "Try it out"}
                                </button>
                              </div>

                              {/* Form Workspace */}
                              <div style={{ display: "grid", gridTemplateColumns: ep.method === "POST" || ep.queryTemplate ? "1fr 1fr" : "1fr", gap: "25px" }}>
                                
                                {/* Parameter Form Inputs */}
                                <div>
                                  {ep.method === "GET" && ep.queryTemplate && (
                                    <div style={{ marginBottom: "15px" }}>
                                      <label style={{ display: "block", fontSize: "13px", fontWeight: 700, marginBottom: "5px" }}>Query string</label>
                                      <input
                                        type="text"
                                        disabled={!tryItOutMode[key]}
                                        value={queryParams[key] || ""}
                                        onChange={(e) => setQueryParams({ ...queryParams, [key]: e.target.value })}
                                        style={{
                                          width: "100%",
                                          padding: "8px",
                                          border: "1px solid #ccc",
                                          borderRadius: "4px",
                                          fontSize: "13px",
                                          fontFamily: "monospace"
                                        }}
                                      />
                                    </div>
                                  )}

                                  {ep.method === "POST" && requestBodies[key] !== undefined && (
                                    <div style={{ marginBottom: "15px" }}>
                                      <label style={{ display: "block", fontSize: "13px", fontWeight: 700, marginBottom: "5px" }}>Request body (JSON)</label>
                                      <textarea
                                        disabled={!tryItOutMode[key]}
                                        value={requestBodies[key]}
                                        onChange={(e) => setRequestBodies({ ...requestBodies, [key]: e.target.value })}
                                        rows={6}
                                        style={{
                                          width: "100%",
                                          padding: "8px",
                                          border: "1px solid #ccc",
                                          borderRadius: "4px",
                                          fontSize: "13px",
                                          fontFamily: "monospace",
                                          resize: "vertical"
                                        }}
                                      />
                                    </div>
                                  )}

                                  {tryItOutMode[key] && (
                                    <button
                                      onClick={() => handleExecute(ep)}
                                      disabled={loading[key]}
                                      style={{
                                        background: "#49cc90",
                                        color: "#fff",
                                        border: "none",
                                        padding: "8px 25px",
                                        borderRadius: "4px",
                                        fontWeight: 700,
                                        fontSize: "13px",
                                        cursor: "pointer",
                                        opacity: loading[key] ? 0.6 : 1
                                      }}
                                    >
                                      {loading[key] ? "Executing..." : "Execute"}
                                    </button>
                                  )}
                                </div>

                                {/* Response Workspace */}
                                <div style={{ display: "flex", flexDirection: "column" }}>
                                  <h4 style={{ fontSize: "13px", fontWeight: 700, margin: "0 0 10px 0" }}>Responses</h4>
                                  
                                  <div style={{
                                    flex: 1,
                                    background: "#1b2730",
                                    color: "#f8f8f2",
                                    padding: "15px",
                                    borderRadius: "4px",
                                    fontFamily: "monospace",
                                    fontSize: "12px",
                                    minHeight: "150px",
                                    position: "relative"
                                  }}>
                                    {responses[key] ? (
                                      <div>
                                        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "5px", marginBottom: "10px", color: "#a6acb9" }}>
                                          <div>
                                            <span>Code: <strong style={{ color: responses[key].status >= 400 ? "#f93e3e" : "#49cc90" }}>{responses[key].status}</strong></span>
                                            <span style={{ marginLeft: "15px" }}>Time: {responses[key].duration}</span>
                                          </div>
                                          <button
                                            onClick={() => handleCopy(JSON.stringify(responses[key].body, null, 2), key)}
                                            style={{
                                              background: "transparent",
                                              border: "none",
                                              color: "#a6acb9",
                                              cursor: "pointer",
                                              display: "flex",
                                              alignItems: "center",
                                              gap: "4px",
                                              fontSize: "11px"
                                            }}
                                          >
                                            {isCopied[key] ? "Copied!" : "Copy"}
                                            <Copy size={12} />
                                          </button>
                                        </div>
                                        <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                                          {JSON.stringify(responses[key].body, null, 2)}
                                        </pre>
                                      </div>
                                    ) : (
                                      <div style={{ color: "#a6acb9", textAlign: "center", position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                                        {loading[key] ? "Loading data from database..." : "No response yet."}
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
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
