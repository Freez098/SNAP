"use client";
import { useNotificationStore, translateNotif } from "@/store/notification-store";
import { useLangStore } from "@/store/lang-store";
import { X, Bell } from "lucide-react";
import { useRouter } from "next/navigation";

export default function GlobalNotification() {
  const { activePopups = [], clearPopup, removeNotification } = useNotificationStore();
  const { lang } = useLangStore();
  const router = useRouter();

  if (activePopups.length === 0) return null;

  return (
    <div style={{
      position: "fixed", top: "80px", right: "24px",
      display: "flex", flexDirection: "column", gap: "12px",
      zIndex: 9999, pointerEvents: "none"
    }}>
      {activePopups.map((popup) => {
        const Icon = popup.icon || Bell;
        // If the notification has translatable keys, use those; otherwise fall back to static string
        const title = popup.titleKey
          ? translateNotif(popup.titleKey, popup.titleParams || {}, lang)
          : popup.title;
        const desc = popup.descKey
          ? translateNotif(popup.descKey, popup.descParams || {}, lang)
          : popup.desc;

        return (
          <div
            key={popup.id}
            className="animate-pop-out"
            style={{
              background: "rgba(15, 23, 42, 0.9)", backdropFilter: "blur(12px)",
              border: `1px solid ${popup.color}50`, borderRadius: "16px", padding: "16px",
              width: "300px",
              boxShadow: `0 10px 40px ${popup.color}25`,
              cursor: "pointer", pointerEvents: "auto",
              position: "relative", overflow: "hidden"
            }}
            onClick={() => {
              router.push(popup.href);
              clearPopup(popup.id);
              if (removeNotification) removeNotification(popup.id);
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearPopup(popup.id);
              }}
              style={{ position: "absolute", top: 12, right: 12, color: "var(--text-faint)", background: "none", border: "none", cursor: "pointer" }}
              className="hover:text-white"
            >
              <X size={14} />
            </button>

            <div style={{ display: "flex", gap: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: `${popup.color}15`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: popup.color, flexShrink: 0
              }}>
                <Icon size={20} />
              </div>
              <div style={{ paddingRight: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#fff", marginBottom: 4 }}>
                  {title}
                </h4>
                <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.4, margin: 0 }}>
                  {desc}
                </p>
              </div>
            </div>

            {/* Progress bar countdown */}
            <div style={{ position: "absolute", bottom: 0, left: 0, height: "3px", width: "100%", background: "rgba(255,255,255,0.05)" }}>
              <div style={{
                height: "100%", background: popup.color, width: "100%",
                animation: "notifProgress 5s linear forwards"
              }} />
            </div>
          </div>
        );
      })}
      <style>{`
        @keyframes notifProgress {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}
