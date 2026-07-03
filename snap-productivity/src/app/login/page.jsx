"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Zap, Eye, EyeOff, Mail, Lock, User, BookOpen, ArrowRight, Sparkles, GraduationCap, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";

/* ── Floating orbs background ── */
function Orb({ style }) {
  return <div style={{ position: "absolute", borderRadius: "50%", filter: "blur(80px)", pointerEvents: "none", ...style }} />;
}

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useAuthStore();

  const [mode, setMode]           = useState("login"); // "login" | "register" | "verify" | "forgot" | "reset"
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [mounted, setMounted]     = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Form fields
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [verifyCode, setVerifyCode] = useState("");

  useEffect(() => { setMounted(true); }, []);

  const redirect = params?.get("redirect") || "/dashboard";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      let endpoint = "/api/auth/login";
      let body = {};

      if (mode === "login") {
        endpoint = "/api/auth/login";
        body = { email, password };
      } else if (mode === "register") {
        endpoint = "/api/auth/register";
        body = { name, email, password };
      } else if (mode === "verify") {
        endpoint = "/api/auth/verify";
        body = { email, code: verifyCode };
      } else if (mode === "forgot") {
        endpoint = "/api/auth/forgot-password";
        body = { email };
      } else if (mode === "reset") {
        endpoint = "/api/auth/reset-password";
        body = { email, code: verifyCode, newPassword };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      // Cek apakah server meminta verifikasi (OTP)
      if (data.needsVerification) {
        setMode("verify");
        setError("");
        setSuccessMsg(data.message || "Email terkirim! Silakan cek kotak masuk Anda.");
        return;
      }

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan.");
        if (res.status === 409 || (data.error && data.error.includes("sudah digunakan"))) {
          // Ganti mode langsung ke login
          setMode("login");
          // Hapus isian password yang mungkin bekas register
          setPassword(""); 
        }
        return;
      }

      if (mode === "register") {
        setMode("verify");
        setSuccessMsg("Pendaftaran berhasil! Kode verifikasi telah dikirim ke email Anda.");
        return;
      }

      if (mode === "forgot") {
        setMode("reset");
        setSuccessMsg("Kode reset telah dikirim ke email Anda.");
        return;
      }

      if (mode === "reset") {
        setMode("login");
        setSuccessMsg("Password berhasil diperbarui! Silakan login.");
        return;
      }

      // Simpan user ke zustand store
      setUser(data.user);
      
      if (mode === "login" || mode === "verify") {
        setIsRedirecting(true);
        setTimeout(() => {
          router.push(redirect);
        }, 2500); // 2.5s animation before jumping
      } else {
        router.push(redirect);
      }
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setMode(m => m === "login" ? "register" : "login");
    setError("");
  }

  if (!mounted) return null;

  if (isRedirecting) {
    return (
      <div style={{
        height: "100dvh", width: "100%", background: "var(--bg-deep)",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden"
      }}>
        {/* Background Ambient */}
        <Orb style={{ width: 600, height: 600, top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "rgba(124,58,237,0.15)", animation: "pulse 3s infinite alternate" }} />
        
        {/* Loading Content */}
        <div style={{ zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", animation: "popOut 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }}>
          <div style={{
            width: "80px", height: "80px", borderRadius: "24px",
            background: "linear-gradient(135deg, var(--purple-500) 0%, var(--purple-700) 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 20px 40px rgba(124,58,237,0.4), inset 0 2px 10px rgba(255,255,255,0.3)",
            marginBottom: "32px", position: "relative"
          }} className="animate-spin-slow">
            <Sparkles size={40} color="#fff" style={{ position: "absolute", animation: "pulse 1.5s infinite alternate" }} />
          </div>
          
          <h2 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "0.05em", marginBottom: "12px" }}>
            SNAP
          </h2>
          
          <div style={{ display: "flex", alignItems: "center", gap: "12px", background: "rgba(255,255,255,0.05)", padding: "10px 20px", borderRadius: "100px", border: "1px solid rgba(255,255,255,0.1)" }}>
            <Loader2 size={16} color="var(--purple-400)" className="animate-spin" />
            <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.1em" }}>INITIALIZING WORKSPACE...</span>
          </div>
        </div>

        <style>{`
          .animate-spin-slow {
            animation: spin-slow 8s linear infinite;
          }
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes popOut {
            0% { transform: scale(0.9); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      height: "100dvh", width: "100%",
      overflowY: "auto",
      background: "var(--bg-deep)",
      display: "flex",
      position: "relative",
      padding: "40px 24px",
    }}>
      {/* Background orbs */}
      <Orb style={{ width: 600, height: 600, top: "-200px", left: "-150px", background: "rgba(124,58,237,0.12)" }} />
      <Orb style={{ width: 500, height: 500, bottom: "-150px", right: "-100px", background: "rgba(37,99,235,0.1)" }} />
      <Orb style={{ width: 300, height: 300, top: "40%", left: "60%", background: "rgba(5,150,105,0.08)" }} />

      {/* Animated grid pattern */}
      <div style={{
        position: "absolute", inset: 0, opacity: 0.03,
        backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
        backgroundSize: "50px 50px",
        pointerEvents: "none",
      }} />

      {/* Card container */}
      <div style={{
        position: "relative", width: "100%", maxWidth: "440px", margin: "auto",
        background: "rgba(16,16,31,0.8)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "24px",
        backdropFilter: "blur(40px)",
        WebkitBackdropFilter: "blur(40px)",
        boxShadow: "0 32px 96px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) inset",
        overflow: "hidden",
        animation: "fadeInUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards",
      }}>
        {/* Top gradient line */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: "1px",
          background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.7), rgba(59,130,246,0.5), transparent)",
        }} />

        {/* Header */}
        <div style={{ padding: "36px 36px 28px", textAlign: "center" }}>
          {/* Logo */}
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "60px", height: "60px", borderRadius: "18px",
            background: "var(--grad-purple)",
            boxShadow: "0 0 40px rgba(124,58,237,0.5)",
            marginBottom: "20px",
          }}>
            <Zap size={26} color="#fff" strokeWidth={2.5} />
          </div>

          <h1 className="font-display" style={{
            fontSize: "26px", fontWeight: 800,
            background: "linear-gradient(135deg,#f0f2ff 0%,#a78bfa 50%,#60a5fa 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: "6px", lineHeight: 1.2,
          }}>
            {mode === "login" ? "Selamat Datang" : mode === "verify" ? "Verifikasi Email" : mode === "forgot" ? "Lupa Password" : mode === "reset" ? "Ganti Password" : "Bergabung ke SNAP"}
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--text-muted)", lineHeight: 1.5 }}>
            {mode === "login"
              ? "Masuk ke platform AI produktivitas kamu"
              : mode === "verify"
              ? `Masukkan 6 digit kode yang dikirim ke ${email}`
              : mode === "forgot"
              ? "Masukkan email untuk menerima kode reset"
              : mode === "reset"
              ? "Buat password baru kamu"
              : "Buat akun gratis dan mulai belajar lebih cerdas"}
          </p>

          {/* Feature pills */}
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "16px", flexWrap: "wrap" }}>
            {[
              { icon: "🤖", label: "AI Study Buddy" },
              { icon: "💰", label: "Smart Wallet" },
              { icon: "📊", label: "Analytics" },
            ].map(f => (
              <span key={f.label} style={{
                display: "inline-flex", alignItems: "center", gap: "5px",
                padding: "4px 10px", borderRadius: "99px",
                background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.2)",
                fontSize: "11px", color: "var(--purple-400)", fontWeight: 500,
              }}>
                {f.icon} {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Tab switcher */}
        {mode !== "verify" && mode !== "forgot" && mode !== "reset" && (
          <div style={{ padding: "0 36px 20px" }}>
            <div style={{
              display: "flex", gap: "4px", padding: "4px",
              background: "rgba(255,255,255,0.04)", borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              {["login", "register"].map(m => (
                <button key={m} onClick={() => { setMode(m); setError(""); setSuccessMsg(""); }}
                  style={{
                    flex: 1, padding: "8px", borderRadius: "8px",
                    fontSize: "13px", fontWeight: 600, border: "none",
                    background: mode === m ? "rgba(139,92,246,0.2)" : "transparent",
                    color: mode === m ? "var(--purple-400)" : "var(--text-muted)",
                    boxShadow: mode === m ? "0 0 20px rgba(139,92,246,0.2)" : "none",
                    transition: "all 0.2s ease", cursor: "pointer", fontFamily: "inherit",
                  }}
                >
                  {m === "login" ? "Masuk" : "Daftar"}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: "0 36px 36px", display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* Error banner */}
          {error && (
            <div style={{
              padding: "11px 14px", borderRadius: "10px",
              background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)",
              color: "#fb7185", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px",
              animation: "fadeInUp 0.2s ease",
            }}>
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Success Message */}
          {successMsg && (
            <div style={{
              padding: "11px 14px", borderRadius: "10px",
              background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)",
              color: "#34d399", fontSize: "13px", display: "flex", alignItems: "center", gap: "8px",
              animation: "fadeInUp 0.2s ease",
            }}>
              <span>✅</span> {successMsg}
            </div>
          )}

          {/* Verification Code — verify & reset mode */}
          {(mode === "verify" || mode === "reset") && (
            <>
              <InputField
                label="Kode Verifikasi" id="snap-verify-code" type="text"
                icon={<Zap size={14} />} placeholder="123456"
                value={verifyCode} onChange={e => setVerifyCode(e.target.value)}
                required
              />
              {mode === "verify" && (
                <button type="button" onClick={() => { setSuccessMsg("Kode baru telah dikirim!"); }}
                  style={{
                    background: "none", border: "none", color: "var(--text-faint)",
                    fontSize: "12px", textAlign: "right", cursor: "pointer", marginTop: "-8px"
                  }}>
                  Tidak menerima email? Kirim ulang
                </button>
              )}
            </>
          )}

          {/* Nama — register only */}
          {mode === "register" && (
            <InputField
              label="Nama Lengkap" id="snap-name" type="text"
              icon={<User size={14} />} placeholder="Masukkan nama lengkap"
              value={name} onChange={e => setName(e.target.value)}
              required
            />
          )}

          {/* Email — hide on verify & reset */}
          {mode !== "verify" && mode !== "reset" && (
            <InputField
              label="Email" id="snap-email" type="email"
              icon={<Mail size={14} />} placeholder="email@kampus.ac.id"
              value={email} onChange={setEmail ? (e => setEmail(e.target.value)) : undefined}
              required
            />
          )}

          {/* Password — hide on verify, forgot, reset */}
          {mode !== "verify" && mode !== "forgot" && mode !== "reset" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <InputField
                label="Password" id="snap-password"
                type={showPass ? "text" : "password"}
                icon={<Lock size={14} />} placeholder={mode === "register" ? "Minimal 6 karakter" : "Password kamu"}
                value={password} onChange={e => setPassword(e.target.value)}
                required
                suffix={
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      style={{ background: "none", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: "4px" }}>
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                }
              />
              {mode === "login" && (
                <button type="button" onClick={() => { setMode("forgot"); setError(""); setSuccessMsg(""); }}
                  style={{
                    background: "none", border: "none", color: "var(--text-faint)",
                    fontSize: "11.5px", textAlign: "right", cursor: "pointer", marginTop: "2px"
                  }}>
                  Lupa password?
                </button>
              )}
              {mode === "register" && password.length > 0 && password.length < 6 && (
                <span style={{ fontSize: "11.5px", color: "#fb7185", paddingLeft: "2px" }}>
                  ⚠️ Password kurang dari 6 karakter
                </span>
              )}
            </div>
          )}

          {/* New Password — reset mode only */}
          {mode === "reset" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <InputField
                label="Password Baru" id="snap-new-password"
                type={showPass ? "text" : "password"}
                icon={<Lock size={14} />} placeholder="Minimal 6 karakter"
                value={newPassword} onChange={e => setNewPassword(e.target.value)}
                required
                suffix={
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    style={{ background: "none", border: "none", color: "var(--text-faint)", cursor: "pointer", padding: "4px" }}>
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                }
              />
            </div>
          )}



          {/* Submit button */}
          <button
            type="submit" disabled={loading}
            id="snap-submit-btn"
            style={{
              marginTop: "6px", padding: "13px",
              borderRadius: "12px", border: "none",
              background: loading ? "rgba(124,58,237,0.4)" : "var(--grad-purple)",
              color: "#fff", fontSize: "14px", fontWeight: 700,
              fontFamily: "inherit", cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              boxShadow: loading ? "none" : "0 0 30px rgba(124,58,237,0.4)",
              transition: "all 0.2s ease",
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: "16px", height: "16px", borderRadius: "50%",
                  border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff",
                  animation: "spin 0.7s linear infinite",
                }} />
                {mode === "login" ? "Masuk..." : mode === "verify" ? "Verifikasi..." : "Mendaftar..."}
              </>
            ) : (
              <>
                <Sparkles size={15} />
                {mode === "login" ? "Masuk ke SNAP" : mode === "verify" ? "Verifikasi Kode" : mode === "forgot" ? "Kirim Kode Reset" : mode === "reset" ? "Ganti Password" : "Buat Akun Gratis"}
                <ArrowRight size={15} />
              </>
            )}
          </button>

          {/* Switch mode link */}
          <div style={{ textAlign: "center", fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            {mode === "verify" || mode === "forgot" || mode === "reset" ? (
              <button type="button" onClick={() => { setMode("login"); setError(""); setSuccessMsg(""); }}
                style={{
                  background: "none", border: "none", color: "var(--purple-400)",
                  fontSize: "13px", fontWeight: 600, cursor: "pointer",
                  padding: 0, fontFamily: "inherit",
                }}>
                ← Kembali ke Login
              </button>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div>
                  {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
                  <button type="button" onClick={switchMode}
                    style={{
                      background: "none", border: "none", color: "var(--purple-400)",
                      fontSize: "13px", fontWeight: 600, cursor: "pointer",
                      padding: 0, fontFamily: "inherit",
                    }}>
                    {mode === "login" ? "Daftar sekarang →" : "Masuk sekarang →"}
                  </button>
                </div>
                {mode === "login" && (
                  <button type="button" onClick={() => setMode("verify")}
                    style={{
                      background: "none", border: "none", color: "var(--text-faint)",
                      fontSize: "12px", cursor: "pointer",
                    }}>
                    Sudah punya kode? Verifikasi akun di sini
                  </button>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          padding: "14px 36px",
          display: "flex", justifyContent: "center", alignItems: "center", gap: "6px",
        }}>
          <Zap size={10} style={{ color: "var(--purple-400)" }} />
          <span style={{ fontSize: "11px", color: "var(--text-faint)" }}>
            SNAP — Smart Navigation & Productivity · AI-Powered
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ height: "100dvh", width: "100%", background: "var(--bg-deep)" }} />}>
      <LoginContent />
    </Suspense>
  );
}

/* ── Reusable Input Field ── */
function InputField({ label, id, type, icon, placeholder, value, onChange, required, autoFocus, suffix }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label htmlFor={id} style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--text-secondary)" }}>
        {label}
      </label>
      <div style={{
        display: "flex", alignItems: "center", gap: "10px",
        padding: "10px 14px",
        background: focused ? "rgba(139,92,246,0.06)" : "rgba(255,255,255,0.03)",
        border: `1px solid ${focused ? "rgba(139,92,246,0.5)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: "10px",
        boxShadow: focused ? "0 0 0 3px rgba(139,92,246,0.12)" : "none",
        transition: "all 0.18s ease",
      }}>
        <span style={{ color: focused ? "var(--purple-400)" : "var(--text-faint)", flexShrink: 0, transition: "color 0.18s" }}>
          {icon}
        </span>
        <input
          id={id} type={type} placeholder={placeholder}
          value={value} onChange={onChange}
          required={required} autoFocus={autoFocus}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{
            flex: 1, background: "transparent", border: "none", outline: "none",
            color: "var(--text-primary)", fontSize: "13.5px", fontFamily: "inherit",
          }}
        />
        {suffix}
      </div>
    </div>
  );
}
