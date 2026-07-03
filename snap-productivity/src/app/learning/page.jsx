"use client";

import Topbar from "@/components/shared/Topbar";
import Link from "next/link";
import {
  Map, Lightbulb, FileQuestion, Search, FileText,
  MessageSquare, CreditCard, FolderOpen, PenTool, Languages,
  ArrowUpRight, BookOpen, Sparkles, Clock, Star,
} from "lucide-react";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function LearningPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const FEATURES = [
    {
      id: 1, href: "/learning/roadmap", Icon: Map,
      title: "AI Personalized Roadmap",
      desc: lang === "ZH" ? "根据考试日期自动生成每日学习路径。" : lang === "ID" ? "Buat jalur belajar harian otomatis berdasarkan tanggal ujianmu." : "Create automatic daily learning paths based on your exam date.",
      color: "#60a5fa", grad: "var(--grad-blue)", tag: "Popular", size: "lg",
    },
    {
      id: 2, href: "/learning/study-buddy", Icon: MessageSquare,
      title: "AI Study Buddy",
      desc: lang === "ZH" ? "讨论材料、练习演讲和演示前问答的聊天机器人。" : lang === "ID" ? "Chatbot diskusi materi, latihan orasi, dan tanya-jawab pra-presentasi." : "Chatbot for material discussion, speech practice, and pre-presentation Q&A.",
      color: "#fb7185", grad: "var(--grad-rose)", tag: "AI Chat", size: "lg",
    },
    {
      id: 3, href: "/learning/explainer", Icon: Lightbulb,
      title: "Concept Explainer",
      desc: lang === "ZH" ? "将复杂理论简化为易于理解的类比。" : lang === "ID" ? "Sederhanakan teori rumit jadi analogi yang mudah dipahami." : "Simplify complex theories into easy-to-understand analogies.",
      color: "#fbbf24", grad: "var(--grad-amber)", tag: null, size: "sm",
    },
    {
      id: 4, href: "/learning/quiz", Icon: FileQuestion,
      title: "Smart Quiz",
      desc: lang === "ZH" ? "上传 PDF，AI 自动生成期中/期末练习题。" : lang === "ID" ? "Upload PDF, AI buat soal latihan UTS/UAS otomatis." : "Upload PDF, AI automatically creates midterm/final practice questions.",
      color: "#a78bfa", grad: "var(--grad-purple)", tag: "New", size: "sm",
    },
    {
      id: 5, href: "/learning/summarizer", Icon: FileText,
      title: "Summarizer",
      desc: lang === "ZH" ? "将 PDF 或文章总结为即时要点。" : lang === "ID" ? "Rangkum PDF atau artikel jadi bullet points instan." : "Summarize PDF or articles into instant bullet points.",
      color: "#34d399", grad: "var(--grad-emerald)", tag: null, size: "sm",
    },
    {
      id: 6, href: "/learning/resources", Icon: Search,
      title: "Resource Finder",
      desc: lang === "ZH" ? "自动搜索免费视频和学术文章参考资料。" : lang === "ID" ? "Cari referensi video & artikel akademis gratis secara otomatis." : "Automatically search for free video & academic article references.",
      color: "#22d3ee", grad: "var(--grad-cyan)", tag: null, size: "sm",
    },
    {
      id: 7, href: "/learning/flashcards", Icon: CreditCard,
      title: "Flashcard Generator",
      desc: lang === "ZH" ? "AI 检测重要术语并将其转化为记忆卡片。" : lang === "ID" ? "AI deteksi istilah penting dan ubah jadi kartu hafalan." : "AI detects important terms and turns them into memory cards.",
      color: "#a78bfa", grad: "var(--grad-purple)", tag: null, size: "sm",
    },
    {
      id: 8, href: "/learning/planner", Icon: FolderOpen,
      title: "Project Planner",
      desc: lang === "ZH" ? "将大任务（论文）分解为带时间估算的小步骤。" : lang === "ID" ? "Bagi tugas besar (Skripsi) jadi langkah kecil dengan estimasi waktu." : "Break big tasks (Thesis) into small steps with time estimates.",
      color: "#60a5fa", grad: "var(--grad-blue)", tag: null, size: "sm",
    },
    {
      id: 9, href: "/learning/optimizer", Icon: PenTool,
      title: "Writing Optimizer",
      desc: lang === "ZH" ? "检查文章——不仅是拼写，还有论点强化建议。" : lang === "ID" ? "Cek esai — bukan cuma typo, tapi saran penguatan argumen." : "Check essays — not just typos, but argument strengthening suggestions.",
      color: "#fbbf24", grad: "var(--grad-amber)", tag: null, size: "sm",
    },
    {
      id: 10, href: "/learning/audio-notes", Icon: Languages,
      title: "AI Translator",
      desc: lang === "ZH" ? "即时将文本、音频和图像翻译成任何语言，支持学术模式。" : lang === "ID" ? "Terjemahkan teks, audio, dan gambar ke bahasa manapun secara instan dengan AI." : "Translate text, audio, and images to any language instantly with AI.",
      color: "#34d399", grad: "var(--grad-emerald)", tag: "New", size: "sm",
    },
  ];

  return (
    <div className="page-shell">
      <Topbar
        title={lang === "ZH" ? "通用学习" : "Universal Learning"}
        subtitle={lang === "ZH" ? "10 项 AI 功能提升您的学术生产力" : lang === "ID" ? "10 Fitur AI untuk produktivitas akademikmu" : "10 AI Features for your academic productivity"}
      />
      <div className="page-scroll">
        <div className="page-container page-stack">

          {/* ══ Module Header ══ */}
          <div style={{
            position: "relative", overflow: "hidden",
            borderRadius: "20px", padding: "28px",
            background: "linear-gradient(135deg, rgba(37,99,235,0.18) 0%, rgba(124,58,237,0.12) 100%)",
            border: "1px solid rgba(37,99,235,0.22)",
          }}>
            <div style={{
              position: "absolute", top: "-50px", right: "-30px",
              width: "220px", height: "220px", borderRadius: "50%",
              background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />
            <div style={{
              position: "absolute", bottom: "-40px", left: "10%",
              width: "160px", height: "160px", borderRadius: "50%",
              background: "radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)",
              pointerEvents: "none",
            }} />

            <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "7px",
                padding: "5px 12px", borderRadius: "99px",
                background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.25)",
                width: "fit-content",
              }}>
                <BookOpen size={12} style={{ color: "var(--blue-400)" }} />
                <span style={{ fontSize: "11.5px", fontWeight: 600, color: "var(--blue-400)" }}>Module 1 & 2</span>
              </div>

              <h2 className="font-display" style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 800, lineHeight: 1.15 }}>
                {t.learningDashboard}
              </h2>
              <p style={{ fontSize: "13.5px", color: "var(--text-muted)", maxWidth: "500px", lineHeight: 1.65 }}>
                {t.learningDesc}
              </p>

              {/* Stats row */}
              <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "4px" }}>
                {[
                  { icon: Sparkles, val: "10", label: t.aiFeatures, color: "#a78bfa" },
                  { icon: Clock,    val: "< 30s", label: t.avgResponse, color: "#60a5fa" },
                  { icon: Star,     val: "4.9★", label: t.studentRating, color: "#fbbf24" },
                ].map(s => (
                  <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <s.icon size={13} style={{ color: s.color }} />
                    <span className="font-display" style={{ fontSize: "13px", fontWeight: 700, color: s.color }}>{s.val}</span>
                    <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ══ Feature Grid ══ */}
          <div style={{
            display: "grid", gap: "14px",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
            gridAutoRows: "auto",
          }}>
            {FEATURES.map((f, i) => (
              <Link key={f.id} href={f.href}
                className="fade-in-up"
                style={{ animationDelay: `${i * 45}ms`, display: "block", height: "100%" }}
              >
                <div className="feature-card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
                    <div style={{
                      width: "40px", height: "40px", borderRadius: "11px",
                      background: f.grad,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: `0 0 18px ${f.color}40`,
                    }}>
                      <f.Icon size={17} color="#fff" strokeWidth={1.8} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {f.tag && (
                        <span style={{
                          fontSize: "10px", fontWeight: 700, padding: "3px 8px",
                          borderRadius: "99px", background: `${f.color}20`,
                          color: f.color, letterSpacing: "0.03em",
                        }}>{f.tag}</span>
                      )}
                      <span style={{
                        fontSize: "10px", fontWeight: 600, padding: "3px 7px",
                        borderRadius: "99px",
                        background: "rgba(255,255,255,0.06)",
                        color: "var(--text-faint)",
                        border: "1px solid var(--border-1)",
                      }}>#{f.id}</span>
                    </div>
                  </div>

                  <h3 style={{ fontSize: "13.5px", fontWeight: 700, marginBottom: "6px", lineHeight: 1.35 }}>
                    {f.title}
                  </h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.6, flex: 1 }}>
                    {f.desc}
                  </p>

                  <div style={{
                    display: "flex", alignItems: "center", gap: "4px",
                    marginTop: "14px", color: f.color,
                    fontSize: "12px", fontWeight: 600,
                  }}>
                    {t.openFeature} <ArrowUpRight size={12} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
