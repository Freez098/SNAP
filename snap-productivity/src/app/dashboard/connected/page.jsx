"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Music, Link2, CheckCircle2, PlayCircle, ChevronLeft, User, Smartphone, Zap, Settings, AlertTriangle, Disc } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Topbar from "@/components/shared/Topbar";
import { useNotificationStore } from "@/store/notification-store";
import { useLangStore } from "@/store/lang-store";
import { translations } from "@/lib/translations";

export default function ConnectedDevicesPage() {
  const router = useRouter();
  const { user, frameColor } = useAuthStore();
  const { lang } = useLangStore();
  const t = translations[lang] || translations.EN;
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [socials, setSocials] = useState({ spotify: false, instagram: false });
  const [nowPlaying, setNowPlaying] = useState(null);
  const [isConnecting, setIsConnecting] = useState(null);

  // Load from localStorage on mount and handle OAuth redirect callback params
  useEffect(() => {
    // 1. Check if we returned from Spotify OAuth redirect with tokens
    const searchParams = new URLSearchParams(window.location.search);
    const spotifyConnected = searchParams.get("spotify_connected");
    
    if (spotifyConnected === "true") {
      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");
      const expiresIn = searchParams.get("expires_in");

      if (accessToken) {
        localStorage.setItem("connected_spotify", "true");
        localStorage.setItem("spotify_access_token", accessToken);
        if (refreshToken) {
          localStorage.setItem("spotify_refresh_token", refreshToken);
        }
        if (expiresIn) {
          const expiresAt = Date.now() + parseInt(expiresIn) * 1000;
          localStorage.setItem("spotify_expires_at", expiresAt.toString());
        }

        addNotification({
          title: "Spotify Connected",
          desc: "Your Spotify account has been connected successfully.",
          icon: CheckCircle2,
          color: "#22c55e",
        });

        // Clean up URL parameters
        router.replace("/dashboard/connected");
      }
    }

    const error = searchParams.get("spotify_error");
    if (error) {
      addNotification({
        title: "Spotify Connection Failed",
        desc: `Error: ${error.replace(/_/g, " ")}`,
        icon: AlertTriangle,
        color: "#fb7185",
      });
      router.replace("/dashboard/connected");
    }

    // 2. Load connection states
    const savedSpotify = localStorage.getItem("connected_spotify") === "true";
    const savedInstagram = localStorage.getItem("connected_instagram") === "true";
    setSocials({ spotify: savedSpotify, instagram: savedInstagram });
  }, [router, addNotification]);

  const handleConnect = (type) => {
    if (type === 'discord' || type === 'twitter' || type === 'tiktok' || type === 'instagram') {
      addNotification({
        title: "Maintenance Mode",
        desc: `${type.charAt(0).toUpperCase() + type.slice(1)} integration is currently under maintenance.`,
        icon: AlertTriangle,
        color: "#fb7185",
      });
      return;
    }

    if (type === 'spotify') {
      setIsConnecting('spotify');
      // Redirect to our secure server-side Spotify login endpoint
      window.location.href = "/api/spotify/login";
    }
  };

  const handleDisconnect = (type) => {
    setSocials(prev => {
      const next = { ...prev, [type]: false };
      localStorage.setItem(`connected_${type}`, "false");
      localStorage.removeItem(`${type}_access_token`);
      localStorage.removeItem(`${type}_refresh_token`);
      localStorage.removeItem(`${type}_expires_at`);
      return next;
    });
    addNotification({
      title: "Disconnected",
      desc: `${type.charAt(0).toUpperCase() + type.slice(1)} has been disconnected.`,
      icon: AlertTriangle,
      color: "#fb7185",
    });
  };

  useEffect(() => {
    let interval;
    if (socials.spotify) {
      const fetchSpotify = async () => {
        try {
          let token = localStorage.getItem("spotify_access_token");
          const expiresAtStr = localStorage.getItem("spotify_expires_at");
          const refreshToken = localStorage.getItem("spotify_refresh_token");

          // Check if token is expired and we have a refresh token
          if (expiresAtStr && refreshToken) {
            const expiresAt = parseInt(expiresAtStr);
            if (Date.now() > expiresAt - 60000) { // Refresh 1 minute before expiry
              console.log("[Spotify] Token expired or close to expiry. Refreshing...");
              const refreshRes = await fetch("/api/spotify/refresh", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh_token: refreshToken })
              });
              if (refreshRes.ok) {
                const refreshData = await refreshRes.json();
                token = refreshData.access_token;
                localStorage.setItem("spotify_access_token", token);
                if (refreshData.refresh_token) {
                  localStorage.setItem("spotify_refresh_token", refreshData.refresh_token);
                }
                const newExpiresAt = Date.now() + refreshData.expires_in * 1000;
                localStorage.setItem("spotify_expires_at", newExpiresAt.toString());
                console.log("[Spotify] Token refreshed successfully.");
              }
            }
          }

          if (!token) return;

          const res = await fetch("/api/spotify/now-playing", {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          if (res.ok) {
            const data = await res.json();
            setNowPlaying(data);
          } else if (res.status === 401) {
            // Unauthorized (token might be invalid), try to refresh immediately
            console.log("[Spotify] Got 401, token might be invalid.");
          }
        } catch (e) {
          console.error(e);
        }
      };
      
      fetchSpotify();
      interval = setInterval(fetchSpotify, 10000);
    } else {
      setNowPlaying(null);
    }
    return () => clearInterval(interval);
  }, [socials.spotify]);

  return (
    <div className="page-shell">
      <Topbar title={t.connectedEcosystem} subtitle={t.connectedEcosystemSub} />
      
      <div className="page-scroll">
        <div className="page-container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px", marginTop: "12px" }}>
             <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)", fontSize: 14, textDecoration: "none" }} className="hover:text-white">
                <ChevronLeft size={16} /> {t.backToDashboard}
             </Link>
             <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 16px", borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border-1)" }}>
                <Smartphone size={16} className="text-blue-400" />
                <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>2 {t.activeDevices}</span>
             </div>
          </div>
 
          <div style={{ marginBottom: "40px" }}>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 900, color: "#fff", marginBottom: "16px", letterSpacing: "-0.02em" }}>
               {t.connectedIdentitiesTitle}
            </h1>
            <p style={{ fontSize: "clamp(14px, 2vw, 18px)", color: "var(--text-muted)", maxWidth: "600px", lineHeight: 1.6 }}>
               {t.connectedIdentitiesDesc}
            </p>
          </div>
 
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "24px" }}>
            
            {/* Spotify Card */}
            <div style={{
              padding: "40px", borderRadius: "32px",
              background: "rgba(10, 10, 15, 0.6)",
              backdropFilter: "blur(40px)",
              border: socials.spotify ? "2px solid #22c55e" : "1px solid rgba(255,255,255,0.1)",
              boxShadow: socials.spotify ? "0 20px 50px rgba(34, 197, 94, 0.15)" : "none",
              position: "relative", transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
              minHeight: "380px"
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                   <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(34, 197, 94, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#22c55e" }}>
                     <Music size={20} />
                   </div>
                   <span style={{ fontSize: "14px", fontWeight: 800, color: "#fff", letterSpacing: "0.1em" }}>SPOTIFY</span>
                </div>
                {socials.spotify ? (
                  <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(34, 197, 94, 0.1)", color: "#22c55e", fontSize: "10px", fontWeight: 800 }}>
                     CONNECTED
                  </div>
                ) : (
                  <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(255, 255, 255, 0.05)", color: "var(--text-muted)", fontSize: "10px", fontWeight: 800 }}>
                     DISCONNECTED
                  </div>
                )}
              </div>
 
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "24px", width: "100%" }}>
                {isConnecting === 'spotify' ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "50px", height: "50px", borderRadius: "50%", border: "3px solid rgba(34, 197, 94, 0.2)", borderTopColor: "#22c55e", animation: "spin 1s linear infinite" }} />
                    <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>Connecting to Spotify...</span>
                  </div>
                ) : socials.spotify ? (
                  <>
                    {nowPlaying?.isPlaying ? (
                      <div style={{
                        width: "100%", padding: "16px", borderRadius: "20px",
                        background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
                        display: "flex", flexDirection: "column", alignItems: "center", gap: "12px"
                      }}>
                        {nowPlaying.albumImageUrl ? (
                          <img
                            src={nowPlaying.albumImageUrl}
                            alt="Album Art"
                            style={{ width: "80px", height: "80px", borderRadius: "14px", boxShadow: "0 10px 20px rgba(0,0,0,0.3)" }}
                          />
                        ) : (
                          <div style={{ width: "80px", height: "80px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Music size={32} className="text-green-500" />
                          </div>
                        )}
                        <div style={{ textAlign: "center" }}>
                          <p style={{ fontSize: "14px", fontWeight: 800, color: "#fff", margin: "0 0 4px 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "220px" }}>
                            {nowPlaying.title}
                          </p>
                          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "220px" }}>
                            {nowPlaying.artist}
                          </p>
                        </div>
                        
                        {/* Custom visualizer bars */}
                        <div style={{ display: "flex", gap: "3px", alignItems: "flex-end", height: "16px" }}>
                          <style>{`
                            @keyframes bar-bounce {
                              from { height: 4px; }
                              to { height: 16px; }
                            }
                          `}</style>
                          <div style={{ width: "3px", height: "16px", background: "#22c55e", borderRadius: "1.5px", animation: "bar-bounce 0.8s ease-in-out infinite alternate" }} />
                          <div style={{ width: "3px", height: "8px", background: "#22c55e", borderRadius: "1.5px", animation: "bar-bounce 0.5s ease-in-out infinite alternate-reverse" }} />
                          <div style={{ width: "3px", height: "12px", background: "#22c55e", borderRadius: "1.5px", animation: "bar-bounce 0.7s ease-in-out infinite alternate" }} />
                          <div style={{ width: "3px", height: "10px", background: "#22c55e", borderRadius: "1.5px", animation: "bar-bounce 0.6s ease-in-out infinite alternate-reverse" }} />
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
                        <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "rgba(34, 197, 94, 0.05)", border: "1px solid rgba(34, 197, 94, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#22c55e" }}>
                          <Music size={32} />
                        </div>
                        <p style={{ fontSize: "13px", color: "var(--text-muted)", maxWidth: "200px" }}>
                          Connected. Play some music on Spotify to see it here!
                        </p>
                      </div>
                    )}
                    <button
                      onClick={() => handleDisconnect('spotify')}
                      style={{
                        padding: "10px 24px", borderRadius: "12px", background: "rgba(239, 68, 68, 0.1)",
                        border: "1px solid rgba(239, 68, 68, 0.2)", color: "#ef4444", fontSize: "12px",
                        fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
                      }}
                      className="hover:bg-red-500/20"
                    >
                      Disconnect
                    </button>
                  </>
                ) : (
                  <>
                     <div style={{ width: "140px", height: "140px", borderRadius: "30px", background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Music size={50} opacity={0.05} />
                     </div>
                     <button onClick={() => handleConnect('spotify')} style={{ padding: "14px 40px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "var(--text-muted)", fontWeight: 700, cursor: "pointer", transition: "all 0.2s", width: "100%" }} className="hover:bg-white/10 hover:text-white">Connect Spotify</button>
                  </>
                )}
              </div>
            </div>
 
            {/* Instagram Card */}
            <div style={{
              padding: "40px", borderRadius: "32px",
              background: "rgba(10, 10, 15, 0.6)",
              backdropFilter: "blur(40px)",
              border: socials.instagram ? "2px solid #ec4899" : "1px solid rgba(255,255,255,0.1)",
              boxShadow: socials.instagram ? "0 20px 50px rgba(236, 72, 153, 0.15)" : "none",
              position: "relative", transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center"
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                   <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(236, 72, 153, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ec4899" }}>
                     <Zap size={20} />
                   </div>
                   <span style={{ fontSize: "14px", fontWeight: 800, color: "#fff", letterSpacing: "0.1em" }}>INSTAGRAM</span>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(251, 113, 133, 0.1)", color: "#fb7185", fontSize: "10px", fontWeight: 800 }}>
                   {t.maintenance}
                </div>
              </div>
 
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "24px" }}>
                 <div style={{ width: "140px", height: "140px", borderRadius: "50%", background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <User size={60} opacity={0.05} />
                 </div>
                 <button onClick={() => handleConnect('instagram')} style={{ padding: "14px 40px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "var(--text-muted)", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} className="hover:bg-white/10 hover:text-white">Connect Instagram</button>
              </div>
            </div>
 
            {/* Discord Card */}
            <div style={{
              padding: "40px", borderRadius: "32px",
              background: "rgba(10, 10, 15, 0.4)",
              backdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.05)",
              position: "relative", transition: "all 0.5s",
              display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
              opacity: 0.8
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                   <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(88, 101, 242, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#5865F2" }}>
                     <Disc size={20} />
                   </div>
                   <span style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.1em" }}>DISCORD</span>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(251, 113, 133, 0.1)", color: "#fb7185", fontSize: "10px", fontWeight: 800 }}>
                   {t.maintenance}
                </div>
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "24px" }}>
                 <div style={{ width: "140px", height: "140px", borderRadius: "30px", background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Disc size={50} opacity={0.05} />
                 </div>
                 <button onClick={() => handleConnect('discord')} style={{ padding: "14px 40px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "var(--text-muted)", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} className="hover:bg-white/10 hover:text-white">Connect Discord</button>
              </div>
            </div>
 
            {/* Twitter/X Card */}
            <div style={{
              padding: "40px", borderRadius: "32px",
              background: "rgba(10, 10, 15, 0.4)",
              backdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.05)",
              position: "relative", transition: "all 0.5s",
              display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
              opacity: 0.8
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                   <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(255, 255, 255, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                   </div>
                   <span style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.1em" }}>TWITTER / X</span>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(251, 113, 133, 0.1)", color: "#fb7185", fontSize: "10px", fontWeight: 800 }}>
                   {t.maintenance}
                </div>
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "24px" }}>
                 <div style={{ width: "140px", height: "140px", borderRadius: "30px", background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="currentColor" opacity="0.05"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                 </div>
                 <button onClick={() => handleConnect('twitter')} style={{ padding: "14px 40px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "var(--text-muted)", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} className="hover:bg-white/10 hover:text-white">Connect X</button>
              </div>
            </div>
 
            {/* TikTok Card */}
            <div style={{
              padding: "40px", borderRadius: "32px",
              background: "rgba(10, 10, 15, 0.4)",
              backdropFilter: "blur(40px)",
              border: "1px solid rgba(255,255,255,0.05)",
              position: "relative", transition: "all 0.5s",
              display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
              opacity: 0.8
            }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                   <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(0, 0, 0, 0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.36-.54.38-.89.98-1.02 1.64-.3 1.64.9 3.35 2.56 3.59 1.18.17 2.45-.3 3.14-1.28.22-.3.36-.64.41-1.01.1-.94.04-1.89.04-2.84 0-2.87 0-5.73.01-8.6z"/></svg>
                   </div>
                   <span style={{ fontSize: "14px", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.1em" }}>TIKTOK</span>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(251, 113, 133, 0.1)", color: "#fb7185", fontSize: "10px", fontWeight: 800 }}>
                   {t.maintenance}
                </div>
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "24px" }}>
                 <div style={{ width: "140px", height: "140px", borderRadius: "30px", background: "rgba(255,255,255,0.01)", border: "1px dashed rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="currentColor" opacity="0.05"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.36-.54.38-.89.98-1.02 1.64-.3 1.64.9 3.35 2.56 3.59 1.18.17 2.45-.3 3.14-1.28.22-.3.36-.64.41-1.01.1-.94.04-1.89.04-2.84 0-2.87 0-5.73.01-8.6z"/></svg>
                 </div>
                 <button onClick={() => handleConnect('tiktok')} style={{ padding: "14px 40px", borderRadius: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-1)", color: "var(--text-muted)", fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }} className="hover:bg-white/10 hover:text-white">Connect TikTok</button>
              </div>
            </div>
 
          </div>
 
          <div style={{ marginTop: "60px", padding: "32px", borderRadius: "24px", background: "rgba(124, 58, 237, 0.05)", border: "1px solid rgba(124, 58, 237, 0.1)", textAlign: "center" }}>
             <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
                {t.oauthNote}
             </p>
          </div>
 
        </div>
      </div>
    </div>
  );
}
