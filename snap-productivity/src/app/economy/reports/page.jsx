"use client";
import { useState, useEffect, useRef } from "react";
import Topbar from "@/components/shared/Topbar";
import { 
  Download, FileText, Table as TableIcon, Image as ImageIcon, 
  ChevronLeft, Loader2, Calendar, Filter, FileDown, 
  ArrowUpRight, ArrowDownLeft, Wallet
} from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { id } from "date-fns/locale";

// Dynamic imports for heavy libraries to avoid SSR issues
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";

export default function ReportsPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [filterMonth, setFilterMonth] = useState("all"); // "all" or "0"-"11"
  const tableRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const res = await fetch("/api/economy/report");
      if (res.ok) {
        const data = await res.json();
        setExpenses(data.expenses || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filteredExpenses = filterMonth === "all" 
    ? expenses 
    : expenses.filter(e => new Date(e.date).getMonth().toString() === filterMonth);

  // EXPORT FUNCTIONS
  const exportToExcel = () => {
    const data = filteredExpenses.map(e => ({
      Tanggal: format(new Date(e.date), "dd MMMM yyyy", { locale: id }),
      Kategori: e.category,
      Deskripsi: e.description,
      Jumlah: e.amount
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan Keuangan");
    XLSX.writeFile(wb, `SNAP_Report_${format(new Date(), "yyyyMMdd")}.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text("Laporan Keuangan SNAP", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Dicetak pada: ${format(new Date(), "dd/MM/yyyy HH:mm")}`, 14, 30);
    
    const tableData = filteredExpenses.map(e => [
      format(new Date(e.date), "dd/MM/yyyy"),
      e.category,
      e.description,
      formatCurrency(e.amount)
    ]);

    autoTable(doc, {
      startY: 40,
      head: [["Tanggal", "Kategori", "Deskripsi", "Jumlah"]],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [124, 58, 237] }, // Purple-600
    });

    doc.save(`SNAP_Report_${format(new Date(), "yyyyMMdd")}.pdf`);
  };

  const exportToImage = async (formatType = "png") => {
    if (!tableRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(tableRef.current, {
        backgroundColor: "#0a0a12",
        scale: 2,
      });
      const dataUrl = canvas.toDataURL(`image/${formatType}`);
      const link = document.createElement("a");
      link.download = `SNAP_Report_${format(new Date(), "yyyyMMdd")}.${formatType}`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-shell">
        <Topbar title="Financial Report" subtitle="Loading data..." />
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
          <Loader2 className="animate-spin text-purple-400" size={32} />
        </div>
      </div>
    );
  }

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const MONTHS = [
    { val: "all", label: "Semua Waktu" },
    { val: "0", label: "Januari" },
    { val: "1", label: "Februari" },
    { val: "2", label: "Maret" },
    { val: "3", label: "April" },
    { val: "4", label: "Mei" },
    { val: "5", label: "Juni" },
    { val: "6", label: "Juli" },
    { val: "7", label: "Agustus" },
    { val: "8", label: "September" },
    { val: "9", label: "Oktober" },
    { val: "10", label: "November" },
    { val: "11", label: "Desember" },
  ];

  return (
    <div className="page-shell">
      <Topbar title="Financial Report" subtitle="Download & Export Transaction History" />
      
      <div className="page-scroll">
        <div className="page-container page-stack" style={{ paddingBottom: 100 }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <Link href="/economy/analytics" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)", fontSize: 14, textDecoration: "none" }} className="hover:text-white">
              <ChevronLeft size={16} /> Kembali ke Analytics
            </Link>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
               {/* Month Filter */}
               <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)", padding: "4px 12px", borderRadius: 12 }}>
                  <Filter size={14} className="text-purple-400" />
                  <select 
                    value={filterMonth}
                    onChange={(e) => setFilterMonth(e.target.value)}
                    style={{ background: "transparent", border: "none", color: "#fff", fontSize: 13, outline: "none", cursor: "pointer", padding: "8px 0" }}
                  >
                    {MONTHS.map(m => (
                      <option key={m.val} value={m.val} style={{ background: "var(--bg-surface)" }}>{m.label}</option>
                    ))}
                  </select>
               </div>

               {/* Summary Card Mini */}
               <div style={{ background: "rgba(124, 58, 237, 0.1)", border: "1px solid rgba(124, 58, 237, 0.2)", borderRadius: 12, padding: "8px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                  <Wallet size={16} className="text-purple-400" />
                  <div>
                    <p style={{ fontSize: 10, color: "var(--text-faint)", textTransform: "uppercase", fontWeight: 700 }}>Total Pengeluaran</p>
                    <p style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>{formatCurrency(totalAmount)}</p>
                  </div>
               </div>
            </div>
          </div>

          {/* Export Options Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 40 }}>
            <button onClick={exportToPDF} className="glass-card hover:translate-y-[-4px]" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, alignItems: "center", cursor: "pointer", transition: "all 0.3s", border: "1px solid var(--border-1)", background: "rgba(244, 63, 94, 0.05)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(244, 63, 94, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--rose-400)" }}>
                <FileText size={24} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Export to PDF</span>
            </button>

            <button onClick={exportToExcel} className="glass-card hover:translate-y-[-4px]" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, alignItems: "center", cursor: "pointer", transition: "all 0.3s", border: "1px solid var(--border-1)", background: "rgba(16, 185, 129, 0.05)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--emerald-400)" }}>
                <TableIcon size={24} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Export to Excel</span>
            </button>

            <button onClick={() => exportToImage("png")} className="glass-card hover:translate-y-[-4px]" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, alignItems: "center", cursor: "pointer", transition: "all 0.3s", border: "1px solid var(--border-1)", background: "rgba(59, 130, 246, 0.05)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(59, 130, 246, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--blue-400)" }}>
                <ImageIcon size={24} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Export as PNG</span>
            </button>

            <button onClick={() => exportToImage("jpg")} className="glass-card hover:translate-y-[-4px]" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, alignItems: "center", cursor: "pointer", transition: "all 0.3s", border: "1px solid var(--border-1)", background: "rgba(245, 158, 11, 0.05)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(245, 158, 11, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--amber-400)" }}>
                <ImageIcon size={24} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Export as JPG</span>
            </button>
          </div>

          {/* Table Preview */}
          <div ref={tableRef} style={{ background: "var(--bg-surface)", border: "1px solid var(--border-1)", borderRadius: 24, overflow: "hidden" }}>
             <div style={{ padding: "24px 32px", borderBottom: "1px solid var(--border-1)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>Transaction Preview</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-faint)", fontSize: 12 }}>
                  <Calendar size={14} />
                  <span>{filterMonth === "all" ? "Showing all records" : `Bulan ${MONTHS.find(m => m.val === filterMonth)?.label}`}</span>
                </div>
             </div>
             
             <div style={{ overflowX: "auto" }}>
               <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                 <thead>
                   <tr style={{ textAlign: "left", background: "rgba(255,255,255,0.02)" }}>
                     <th style={{ padding: "16px 32px", color: "var(--text-faint)", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: "0.1em" }}>Tanggal</th>
                     <th style={{ padding: "16px 32px", color: "var(--text-faint)", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: "0.1em" }}>Kategori</th>
                     <th style={{ padding: "16px 32px", color: "var(--text-faint)", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: "0.1em" }}>Deskripsi</th>
                     <th style={{ padding: "16px 32px", color: "var(--text-faint)", fontWeight: 700, textTransform: "uppercase", fontSize: 11, letterSpacing: "0.1em", textAlign: "right" }}>Jumlah</th>
                   </tr>
                 </thead>
                 <tbody>
                   {filteredExpenses.length === 0 ? (
                     <tr>
                       <td colSpan={4} style={{ padding: 60, textAlign: "center", color: "var(--text-faint)" }}>
                         Belum ada transaksi untuk dilaporkan pada periode ini.
                       </td>
                     </tr>
                   ) : (
                     filteredExpenses.map((e, i) => (
                       <tr key={e.id} style={{ borderBottom: "1px solid var(--border-1)", transition: "background 0.2s" }} className="hover:bg-white/5">
                         <td style={{ padding: "16px 32px", color: "var(--text-secondary)" }}>
                           {format(new Date(e.date), "dd MMM yyyy", { locale: id })}
                         </td>
                         <td style={{ padding: "16px 32px" }}>
                           <span style={{ background: "rgba(255,255,255,0.05)", padding: "4px 10px", borderRadius: 8, fontSize: 12, fontWeight: 600 }}>{e.category}</span>
                         </td>
                         <td style={{ padding: "16px 32px", color: "#fff", fontWeight: 500 }}>{e.description}</td>
                         <td style={{ padding: "16px 32px", textAlign: "right", fontWeight: 700, color: "var(--rose-400)" }}>
                           -{formatCurrency(e.amount)}
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
             </div>
             
             {/* Table Footer / Summary */}
             <div style={{ padding: "24px 32px", background: "rgba(255,255,255,0.02)", display: "flex", justifyContent: "flex-end", gap: 40 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 12, color: "var(--text-faint)", marginBottom: 4 }}>TOTAL RECORDS</p>
                  <p style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>{filteredExpenses.length} Transaksi</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 12, color: "var(--text-faint)", marginBottom: 4 }}>TOTAL SPENT</p>
                  <p style={{ fontSize: 16, fontWeight: 800, color: "var(--rose-400)" }}>{formatCurrency(totalAmount)}</p>
                </div>
             </div>
          </div>

        </div>
      </div>

      {exporting && (
        <div style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(4px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
           <Loader2 className="animate-spin text-purple-400" size={40} />
           <p style={{ color: "#fff", fontWeight: 700 }}>Generating Image...</p>
        </div>
      )}
    </div>
  );
}
