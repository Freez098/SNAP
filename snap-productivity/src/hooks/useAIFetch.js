/**
 * useAIFetch — shared wrapper for all AI API calls in SNAP.
 *
 * Features:
 * - PRE-CHECK: If quota was already detected as exceeded (from any previous call),
 *   fires the notification IMMEDIATELY on click without waiting for the API.
 * - POST-CHECK: If a new quota error comes back, stores the state and fires notification.
 * - All errors (connection, 500) also trigger the global notification popup.
 */
import { useNotificationStore } from "@/store/notification-store";
import { useLangStore } from "@/store/lang-store";
import { useModelStore } from "@/store/model-store";
import { AlertTriangle } from "lucide-react";

export function useAIFetch() {
  const { addNotification, aiQuotaExceeded, setAIQuotaExceeded } = useNotificationStore();
  const { model, setExhausted } = useModelStore();
  const { lang } = useLangStore();
  const isEN = lang === "EN";

  const fireQuotaNotif = () => {
    const isZH = lang === "ZH";
    addNotification({
      title: isEN ? "⚠️ AI Quota Exceeded" : (isZH ? "⚠️ AI 额度已用尽" : "⚠️ Kuota AI Habis"),
      desc: isEN
        ? "Free API limit reached. Update your API key or wait a few minutes."
        : (isZH ? "免费 API 额度已满。请稍后再试或更新您的 API Key。" : "Batas API gratis tercapai. Update API key atau tunggu beberapa menit."),
      icon: AlertTriangle,
      color: "#f59e0b",
      href: "#",
    });
  };

  /**
   * @param {string} url  - API endpoint, e.g. "/api/generate"
   * @param {object} body - Request body to POST as JSON
   * @returns {{ data: object|null, isQuota: boolean, error: string|null }}
   */
  const aiFetch = async (url, body) => {
    // ── PRE-CHECK: fire instantly if quota already known to be exceeded ──
    if (aiQuotaExceeded) {
      fireQuotaNotif();
      return { data: null, isQuota: true, error: "Quota exceeded (cached)" };
    }

    try {
      const payload = { ...body };
      // Inject selected model if not explicitly provided
      if (!payload.modelId) payload.modelId = model;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let errData = {};
        try { errData = await res.json(); } catch (_) {}

        const isQuota = res.status === 429 || errData.error === "QUOTA_EXCEEDED";

        if (isQuota) {
          // Mark this specific model as exhausted
          setExhausted(payload.modelId || model, true);
          // Mark quota as exceeded globally — all future clicks fire instantly
          setAIQuotaExceeded(true);
          fireQuotaNotif();
          return { data: null, isQuota: true, error: errData.message || "Quota exceeded" };
        }

        addNotification({
          title: isEN ? "❌ AI Error" : (lang === "ZH" ? "❌ AI 错误" : "❌ AI Error"),
          desc: errData.error || errData.message || (isEN ? "Something went wrong." : (lang === "ZH" ? "出错了，请稍后再试。" : "Terjadi kesalahan.")),
          icon: AlertTriangle,
          color: "#f43f5e",
          href: "#",
        });
        return { data: null, isQuota: false, error: errData.error || "Unknown error" };
      }

      const data = await res.json();
      // If successful, clear exhaustion for this model
      setExhausted(payload.modelId || model, false);
      return { data, isQuota: false, error: null };

    } catch (e) {
      addNotification({
        title: isEN ? "❌ Connection Error" : (lang === "ZH" ? "❌ 连接失败" : "❌ Koneksi Bermasalah"),
        desc: isEN ? "Could not reach the AI. Check your internet." : (lang === "ZH" ? "无法连接 AI 服务，请检查网络。" : "Tidak bisa menghubungi AI. Periksa koneksi."),
        icon: AlertTriangle,
        color: "#f43f5e",
        href: "#",
      });
      return { data: null, isQuota: false, error: e.message };
    }
  };

  return { aiFetch, aiQuotaExceeded, resetQuota: () => setAIQuotaExceeded(false) };
}
