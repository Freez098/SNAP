"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { 
  User, Mail, Camera, Save, LogOut, ChevronLeft, ShieldCheck, 
  X, Scissors, Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cropper from "react-easy-crop";
import getCroppedImg from "@/lib/cropImage";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function ProfilePage() {
  const { user, setUser, logout, frameColor, setFrameColor } = useAuthStore();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const router = useRouter();
  
  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const [message, setMessage] = useState({ type: "", content: "" });
  const fileInputRef = useRef(null);

  // Crop States
  const [image, setImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);

  const onCropComplete = useCallback((_area, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleSaveName = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setMessage({ type: "", content: "" });

    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, name: data.user.name });
        setMessage({ type: "success", content: t.profileUpdated });
      } else {
        setMessage({ type: "error", content: data.error || t.profileUpdateFailed });
      }
    } catch {
      setMessage({ type: "error", content: t.serverError });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", content: t.photoTooLarge });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
  };

  const handleCropSave = async () => {
    setLoading(true);
    try {
      const croppedImage = await getCroppedImg(image, croppedAreaPixels);
      
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: croppedImage }),
      });

      const data = await res.json();
      if (res.ok) {
        setUser({ ...user, avatar: data.user.avatar });
        setMessage({ type: "success", content: t.photoCropped });
        setShowCropper(false);
        setImage(null);
      } else {
        setMessage({ type: "error", content: data.error || t.photoSaveFailed });
      }
    } catch (e) {
      console.error(e);
      setMessage({ type: "error", content: t.photoProcessFailed });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const triggerUpload = () => fileInputRef.current?.click();

  return (
    <main style={{
      flex: 1, padding: "clamp(16px, 3vw, 32px)",
      background: "var(--bg-deep)",
      minHeight: "100vh",
      overflowY: "auto",
    }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link href="/dashboard" style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          color: "var(--text-muted)", fontSize: "14px", textDecoration: "none",
          marginBottom: "24px", transition: "color 0.2s",
        }} className="hover:!text-white">
          <ChevronLeft size={16} /> {t.backToDashboard}
        </Link>

        <h1 className="font-display" style={{
          fontSize: "32px", fontWeight: 800, color: "#fff", marginBottom: "8px",
        }}>
          {t.profileSettings}
        </h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "40px" }}>
          {t.profileSettingsDesc}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-8">
          {/* Main Content */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            
            {message.content && (
              <div style={{
                padding: "12px 16px", borderRadius: "12px",
                background: message.type === "success" ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)",
                border: `1px solid ${message.type === "success" ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)"}`,
                color: message.type === "success" ? "#34d399" : "#fb7185",
                fontSize: "14px",
              }}>
                {message.type === "success" ? "✅ " : "⚠️ "} {message.content}
              </div>
            )}

            <section style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-1)",
              borderRadius: "20px",
              padding: "24px",
            }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#fff", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                <User size={18} className="text-purple-400" /> {t.basicInfo}
              </h2>

              <form onSubmit={handleSaveName} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>{t.emailLabel}</label>
                  <div style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px 16px", background: "rgba(255,255,255,0.02)",
                    border: "1px solid var(--border-1)", borderRadius: "12px",
                    color: "var(--text-faint)",
                  }}>
                    <Mail size={16} /> {user?.email}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>{t.fullName}</label>
                  <div style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "2px 16px", background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--border-1)", borderRadius: "12px",
                  }} className="focus-within:border-purple-500/50">
                    <User size={16} color="var(--text-faint)" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.yourNamePlaceholder}
                      style={{
                        flex: 1, padding: "10px 0", background: "transparent",
                        border: "none", outline: "none", color: "#fff", fontSize: "14px",
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: "12px", borderRadius: "12px",
                    background: "var(--grad-purple)", color: "#fff",
                    border: "none", fontWeight: 700, fontSize: "14px",
                    cursor: loading ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  <Save size={16} /> {loading ? t.savingName : t.saveName}
                </button>
              </form>
            </section>

            <section style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-1)",
              borderRadius: "20px",
              padding: "24px",
            }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#fff", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                <Sparkles size={18} className="text-purple-400" /> {t.neonFrame}
              </h2>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "16px" }}>{t.neonFrameDesc}</p>
              
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {[
                  { id: "purple", color: "var(--purple-400)", label: "Cyberpunk" },
                  { id: "emerald", color: "var(--emerald-400)", label: "Matrix" },
                  { id: "blue", color: "var(--blue-400)", label: "Plasma" },
                  { id: "rose", color: "var(--rose-400)", label: "Inferno" },
                  { id: "amber", color: "var(--amber-400)", label: "Gold" }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFrameColor(item.color)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "12px",
                      background: frameColor === item.color ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${frameColor === item.color ? item.color : "var(--border-1)"}`,
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      transition: "all 0.2s",
                      boxShadow: frameColor === item.color ? `0 0 15px ${item.color}` : "none"
                    }}
                  >
                    <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Danger Zone */}
            <section style={{
              background: "rgba(244,63,94,0.05)",
              border: "1px solid rgba(244,63,94,0.1)",
              borderRadius: "20px",
              padding: "24px",
            }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700, color: "#fb7185", marginBottom: "8px" }}>{t.dangerZone}</h2>
              <button
                onClick={handleLogout}
                style={{
                  padding: "12px 20px", borderRadius: "12px",
                  background: "rgba(244,63,94,0.1)", color: "#fb7185",
                  border: "1px solid rgba(244,63,94,0.2)", fontWeight: 700,
                  fontSize: "14px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: "8px",
                  transition: "all 0.2s",
                }}
                className="hover:bg-red-500/20"
              >
                <LogOut size={16} /> {t.signOut}
              </button>
            </section>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-1)",
              borderRadius: "20px",
              padding: "32px 24px",
              textAlign: "center",
            }}>
              <div style={{ position: "relative", display: "inline-block", marginBottom: "20px" }}>
                <div style={{
                  width: "120px", height: "120px", borderRadius: "50%",
                  background: "var(--grad-purple)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "42px", fontWeight: 800, color: "#fff",
                  boxShadow: `0 0 30px ${frameColor}, inset 0 0 15px ${frameColor}`,
                  border: `4px solid ${frameColor}`,
                  overflow: "hidden",
                  transition: "all 0.3s ease"
                }}>
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    (user?.name || "U").charAt(0).toUpperCase()
                  )}
                </div>
                <button
                  onClick={triggerUpload}
                  disabled={loading}
                  title={t.camera || "Change photo"}
                  style={{
                    position: "absolute", bottom: "5px", right: "5px",
                    width: "36px", height: "36px", borderRadius: "50%",
                    background: "#fff", color: "#000", border: "none",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: loading ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    transition: "all 0.2s",
                  }}
                  className="hover:scale-110"
                >
                  <Camera size={18} />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>

              <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>{user?.name}</h3>
              <p style={{ fontSize: "13px", color: "var(--text-faint)", marginBottom: "20px" }}>{user?.faculty || "Pro Student"}</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ padding: "10px", borderRadius: "10px", background: "rgba(139,92,246,0.05)", display: "flex", alignItems: "center", gap: "10px", fontSize: "12px", color: "var(--purple-400)", textAlign: "left" }}>
                  <ShieldCheck size={14} /> {t.verified}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CROP MODAL ── */}
      {showCropper && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.9)",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          padding: "20px",
        }}>
          <div style={{
            width: "100%", maxWidth: "500px", height: "500px",
            position: "relative", background: "#111",
            borderRadius: "20px", overflow: "hidden",
          }}>
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>

          <div style={{
            marginTop: "24px", width: "100%", maxWidth: "500px",
            display: "flex", flexDirection: "column", gap: "20px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ color: "#fff", fontSize: "13px" }}>Zoom</span>
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                onChange={(e) => setZoom(Number(e.target.value))}
                style={{ flex: 1, accentColor: "#7c3aed" }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={() => { setShowCropper(false); setImage(null); }}
                style={{
                  flex: 1, padding: "12px", borderRadius: "12px",
                  background: "rgba(255,255,255,0.1)", color: "#fff",
                  border: "none", fontWeight: 700, cursor: "pointer",
                  transition: "all 0.2s",
                }}
                className="hover:bg-white/20"
              >
                {t.cancelBtn || t.cancel}
              </button>
              <button
                onClick={handleCropSave}
                disabled={loading}
                style={{
                  flex: 2, padding: "12px", borderRadius: "12px",
                  background: "var(--grad-purple)", color: "#fff",
                  border: "none", fontWeight: 700,
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  opacity: loading ? 0.7 : 1,
                  transition: "all 0.2s",
                }}
              >
                <Scissors size={16} /> {loading ? t.processing : t.cropAndSave}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
