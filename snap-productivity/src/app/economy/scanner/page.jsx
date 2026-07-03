"use client";
import { useState, useRef, useEffect } from "react";
import Topbar from "@/components/shared/Topbar";
import { Camera, Scan, CheckCircle2, Receipt, Upload, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useAIFetch } from "@/hooks/useAIFetch";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function ScannerPage() {
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;

  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const { aiFetch } = useAIFetch();

  useEffect(() => {
    return () => { stopCamera(); };
  }, []);

  const startCamera = async () => {
    try {
      setCameraActive(true);
      setResult(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error(err);
      alert(t.cameraPermission);
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanning(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const base64Data = canvas.toDataURL('image/jpeg').split(',')[1];
    stopCamera();
    await processImage(base64Data, 'image/jpeg');
  };

  const processImage = async (base64Data, fileType) => {
    setScanning(true);
    setResult(null);
    try {
      const { data, error } = await aiFetch('/api/generate', {
        prompt: 'Extract data from this receipt',
        type: 'scanner',
        imageBase64: base64Data,
        fileType: fileType || 'image/jpeg'
      });
      if (!data || error) { setScanning(false); return; }
      const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(jsonText);
      setResult(parsed);
    } catch (err) {
      console.error(err);
      alert(t.scanError + err.message);
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result.split(',')[1];
        await processImage(base64Data, file.type || 'image/jpeg');
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      alert(t.fileError + err.message);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="page-shell">
      <Topbar title={t.scannerTitle} subtitle={t.scannerSub} />
      <div className="page-scroll">
        <div className="page-container page-stack">

          <div style={{ borderRadius: 20, padding: 24, background: "linear-gradient(135deg,rgba(14,165,233,0.15) 0%,rgba(14,165,233,0.05) 100%)", border: "1px solid rgba(14,165,233,0.22)", position: "relative", overflow: "hidden" }}>
             <div style={{ position: "absolute", top: -40, right: -20, width: 160, height: 160, borderRadius: "50%", background: "radial-gradient(circle,rgba(14,165,233,0.2) 0%,transparent 70%)", pointerEvents: "none" }} />
             <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: "var(--grad-sky)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(14,165,233,0.4)", flexShrink: 0 }}>
                <Camera size={20} color="#fff" />
              </div>
              <div>
                <h2 className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>{t.smartScanner}</h2>
                <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.scannerSubDesc}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Scanner View */}
            <div style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", position: "relative", minHeight: 350, overflow: "hidden" }}>
              {scanning && (
                <div style={{ position: "absolute", left: 0, right: 0, height: 4, background: "var(--grad-sky)", boxShadow: "0 0 20px var(--sky-400)", animation: "scanline 2s ease-in-out infinite alternate" }} />
              )}
              
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} style={{ display: "none" }} />
              <canvas ref={canvasRef} style={{ display: "none" }} />
              
              {cameraActive ? (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                  <div style={{ width: "100%", maxWidth: 300, aspectRatio: "3/4", borderRadius: 16, overflow: "hidden", position: "relative", background: "#000", border: "2px solid var(--sky-400)", boxShadow: "0 0 20px rgba(14,165,233,0.3)" }}>
                    <video ref={videoRef} autoPlay playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, boxShadow: "inset 0 0 0 4px rgba(14,165,233,0.5)", pointerEvents: "none" }} />
                    <div style={{ position: "absolute", top: 20, left: 20, width: 20, height: 20, borderTop: "3px solid #fff", borderLeft: "3px solid #fff" }} />
                    <div style={{ position: "absolute", top: 20, right: 20, width: 20, height: 20, borderTop: "3px solid #fff", borderRight: "3px solid #fff" }} />
                    <div style={{ position: "absolute", bottom: 20, left: 20, width: 20, height: 20, borderBottom: "3px solid #fff", borderLeft: "3px solid #fff" }} />
                    <div style={{ position: "absolute", bottom: 20, right: 20, width: 20, height: 20, borderBottom: "3px solid #fff", borderRight: "3px solid #fff" }} />
                  </div>
                  
                  <div style={{ display: "flex", gap: 16 }}>
                    <button onClick={stopCamera} className="snap-btn snap-btn-outline" style={{ borderRadius: 99, padding: "12px 20px" }}>
                      {t.cancelBtn || t.cancel}
                    </button>
                    <button onClick={capturePhoto} className="snap-btn snap-btn-primary" style={{ borderRadius: 99, padding: "12px 24px", background: "var(--grad-sky)" }}>
                      <Camera size={18} /> {t.takePicture}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
                    {/* Camera Button */}
                    <div onClick={startCamera} style={{ width: 100, height: 100, borderRadius: 20, border: "2px dashed rgba(14,165,233,0.5)", background: scanning ? "rgba(14,165,233,0.1)" : "rgba(255,255,255,0.02)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.3s", position: "relative" }} className="hover:!border-[var(--sky-400)] hover:bg-sky-500/10">
                      {scanning ? <Scan size={32} style={{ color: "var(--sky-400)", animation: "pulse 1.5s infinite" }} /> : <Camera size={32} style={{ color: "var(--sky-400)", marginBottom: 8 }} />}
                      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)" }}>{t.cameraPC}</span>
                    </div>
                    
                    {/* Upload Button */}
                    <div onClick={() => fileInputRef.current?.click()} style={{ width: 100, height: 100, borderRadius: 20, border: "2px dashed rgba(139,92,246,0.5)", background: scanning ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.02)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.3s", position: "relative" }} className="hover:!border-[var(--purple-400)] hover:bg-purple-500/10">
                      {scanning ? <Scan size={32} style={{ color: "var(--purple-400)", animation: "pulse 1.5s infinite" }} /> : <Upload size={32} style={{ color: "var(--purple-400)", marginBottom: 8 }} />}
                      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)" }}>{t.chooseFile}</span>
                    </div>
                  </div>
                  
                  <p style={{ fontSize: 13, fontWeight: 600, color: scanning ? "var(--sky-400)" : "var(--text-secondary)", textAlign: "center" }}>
                    {scanning ? t.aiReadingReceipt : t.chooseSource}
                  </p>
                </>
              )}
            </div>

            {/* Receipt Result */}
            {result ? (
              <div className="fade-in-up" style={{ borderRadius: 20, background: "#f8fafc", padding: 24, position: "relative", color: "#0f172a" }}>
                <div style={{ position: "absolute", top: -8, left: 16, right: 16, height: 16, background: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.05) 10px, rgba(0,0,0,0.05) 20px)", borderRadius: "10px 10px 0 0" }} />
                
                <div style={{ textAlign: "center", borderBottom: "2px dashed #cbd5e1", paddingBottom: 16, marginBottom: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, fontFamily: "monospace", textTransform: "uppercase" }}>{result.merchant}</h3>
                  <p style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace" }}>{result.date}</p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, fontFamily: "monospace", fontSize: 13 }}>
                  {result.items?.map((item, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>{item.qty}x {item.name}</span>
                      <span>{formatCurrency(item.price)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: "2px dashed #cbd5e1", paddingTop: 16, display: "flex", flexDirection: "column", gap: 8, fontFamily: "monospace", fontSize: 13 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b" }}>
                    <span>Subtotal</span><span>{formatCurrency(result.subtotal)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b" }}>
                    <span>Tax (10%)</span><span>{formatCurrency(result.tax)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, marginTop: 8 }}>
                    <span>TOTAL</span><span>{formatCurrency(result.total)}</span>
                  </div>
                </div>

                <button 
                  className="snap-btn hover:scale-105" 
                  onClick={async () => {
                    try {
                      const itemsSummary = result.items && result.items.length > 0
                        ? result.items.map(item => `${item.qty}x ${item.name} (${formatCurrency(item.price)})`).join(", ")
                        : "";
                      const descriptionWithItems = itemsSummary
                        ? `${result.merchant || "Receipt"} || ${itemsSummary}`
                        : (result.merchant || "Receipt");

                      const res = await fetch("/api/economy/expenses", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          description: descriptionWithItems,
                          category: "Food & Drinks",
                          amount: result.total || 0,
                        }),
                      });
                      if (res.ok) {
                        alert(t.savedToWallet);
                        setResult(null);
                      } else {
                        const data = await res.json();
                        alert(data.error || "Failed to save.");
                      }
                    } catch (err) {
                      console.error(err);
                      alert("Error saving to wallet.");
                    }
                  }}
                  style={{ width: "100%", justifyContent: "center", background: "var(--grad-emerald)", color: "#fff", marginTop: 24, border: "none", transition: "all 0.3s" }}
                >
                  <CheckCircle2 size={16} /> {t.saveToWallet}
                </button>
              </div>
            ) : (
              <div style={{ borderRadius: 20, background: "var(--bg-card)", border: "1px solid var(--border-1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", color: "var(--text-faint)", textAlign: "center" }}>
                <Receipt size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
                <p style={{ fontSize: 13 }}>{t.ocrResultDesc}</p>
              </div>
            )}

          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scanline { 0% { top: 0; } 100% { top: 100%; } }
      `}} />
    </div>
  );
}
