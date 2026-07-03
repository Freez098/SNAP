"use client";
import Topbar from "@/components/shared/Topbar";
import { Download, FileText, CheckCircle2 } from "lucide-react";

export default function ReportPage() {
  return (
    <div className="page-shell">
      <Topbar title="Financial Report Export" subtitle="Fitur #20 · Smart Economy" />
      <div className="page-scroll">
        <div className="page-container page-stack">

          <div style={{ borderRadius: 20, padding: 32, background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
             <div style={{ width: 64, height: 64, borderRadius: 20, background: "var(--grad-emerald)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 30px rgba(16,185,129,0.4)", marginBottom: 24 }}>
                <FileText size={32} color="#fff" />
             </div>
             
             <h2 className="font-display" style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Download Laporan Bulanan</h2>
             <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 32 }}>
               Ekspor seluruh riwayat pengeluaran, komposisi kategori, dan analisis AI kamu ke dalam format PDF atau Excel yang rapi.
             </p>

             <div style={{ display: "flex", gap: 16, width: "100%", flexWrap: "wrap" }}>
                <button className="snap-btn snap-btn-secondary" style={{ flex: 1, minWidth: 140, height: 48, justifyContent: "center" }}>
                   Export to Excel (.xlsx)
                </button>
                <button className="snap-btn snap-btn-primary" style={{ flex: 1, minWidth: 140, height: 48, justifyContent: "center", background: "var(--grad-emerald)" }}>
                   <Download size={16} /> Download PDF
                </button>
             </div>
             
             <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--emerald-400)", background: "rgba(16,185,129,0.1)", padding: "8px 16px", borderRadius: 99 }}>
               <CheckCircle2 size={14} /> Laporan April 2026 sudah siap
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
