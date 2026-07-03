import { create } from "zustand";
import { Bell, AlertTriangle, CheckCircle2, Info, Star, Wallet, Map } from "lucide-react";

// --- Translation map for auto-translatable notifications ---
export const NOTIF_TRANSLATIONS = {
  // Schedule
  "schedule.now.title":    { EN: "Time for: {task}",      ID: "Waktunya: {task}",       ZH: "该: {task}" },
  "schedule.now.desc":     { EN: "Your schedule for {time} has arrived. Let's go!", ID: "Jadwal kamu untuk jam {time} sudah tiba. Semangat!", ZH: "你在 {time} 的日程已到。加油！" },
  "schedule.late.title":   { EN: "Missed {diff}m: {task}", ID: "Terlewat {diff}m: {task}", ZH: "错过 {diff}分钟: {task}" },
  "schedule.late.desc":    { EN: "You haven't completed your {time} schedule. Don't forget!", ID: "Kamu belum menyelesaikan jadwal jam {time}. Jangan lupa ya!", ZH: "你还没完成 {time} 的日程。别忘了哦！" },
  // Daily Limit
  "limit.over.title":      { EN: "Limit Exceeded!",    ID: "Limit Terlampaui!",  ZH: "超出限额！" },
  "limit.over.desc":       { EN: "Today's spending has exceeded the daily limit by {amount}.", ID: "Pengeluaran hari ini sudah melebihi batas harian sebesar {amount}.", ZH: "今天的支出已经超过每日限额 {amount}。" },
  "limit.warn.title":      { EN: "Limit Warning",      ID: "Peringatan Limit",   ZH: "限额警告" },
  "limit.warn.desc":       { EN: "Careful! Your spending has reached {pct}% of your daily limit.", ID: "Hati-hati! Pengeluaranmu sudah mencapai {pct}% dari batas harian.", ZH: "小心！你的支出已经达到每日限额的 {pct}%。" },
  // Study
  "study.exam.title":      { EN: "Exam Day!",          ID: "Hari Ujian!",        ZH: "考试日！" },
  "study.exam.desc":       { EN: "Today is your {topic} exam. Good luck!", ID: "Hari ini adalah jadwal ujian {topic}. Semoga beruntung!", ZH: "今天是 {topic} 的考试日。祝你好运！" },
  "study.near.title":      { EN: "Exam Approaching!",  ID: "Ujian Mendekat!",    ZH: "考试临近！" },
  "study.near.desc":       { EN: "Your {topic} exam is in {days} days. Have you completed today's target?", ID: "Ujian {topic} tinggal {days} hari lagi. Sudah selesaikan target hari ini?", ZH: "{topic} 考试还有 {days} 天。今天的目标完成了吗？" },
  // Subscriptions
  "sub.due.title":         { EN: "Subscription Bill",  ID: "Tagihan Langganan",  ZH: "订阅账单" },
  "sub.due.desc":          { EN: "{name} subscription is due! Please renew immediately.", ID: "Langganan {name} sudah jatuh tempo! Segera lakukan perpanjangan.", ZH: "{name} 订阅已到期！请立即续费。" },
  "sub.soon.title":        { EN: "Subscription Bill",  ID: "Tagihan Langganan",  ZH: "订阅账单" },
  "sub.soon.desc":         { EN: "{name} subscription will be due in {days} days.", ID: "Langganan {name} akan jatuh tempo dalam {days} hari.", ZH: "{name} 订阅将在 {days} 天后到期。" },
  "sub.ok.title":          { EN: "Status Controlled",  ID: "Status Terkendali",  ZH: "状态良好" },
  "sub.ok.desc":           { EN: "Your finances and study schedule are safe today! No urgent bills.", ID: "Keuangan dan jadwal belajar Anda hari ini aman! Tidak ada tagihan mendesak.", ZH: "你今天的财务和学习日程都很安全！没有紧急账单。" },
};

export function translateNotif(key, params = {}, lang = "EN") {
  const entry = NOTIF_TRANSLATIONS[key];
  if (!entry) return key;
  let str = entry[lang] || entry["EN"] || key;
  Object.entries(params).forEach(([k, v]) => {
    str = str.replaceAll(`{${k}}`, v);
  });
  return str;
}

export const useNotificationStore = create((set) => ({
  notifications: [],

  // Pop-out state for multiple stacking popups
  activePopups: [],

  // AI quota state — persists across all pages until user refreshes or key is updated
  aiQuotaExceeded: false,
  setAIQuotaExceeded: (val) => set({ aiQuotaExceeded: val }),

  // Subscriptions notification state
  hasNotifiedSubs: false,
  setHasNotifiedSubs: (val) => set({ hasNotifiedSubs: val }),

  addNotification: (notif) => {
    const id = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
    const newNotif = {
      id,
      // For translatable notifications, store the key + params
      titleKey: notif.titleKey || null,
      titleParams: notif.titleParams || {},
      descKey: notif.descKey || null,
      descParams: notif.descParams || {},
      // Fallback static strings (for non-translatable notifs)
      title: notif.title || "Pemberitahuan Baru",
      desc: notif.desc || "",
      icon: notif.icon || Bell,
      color: notif.color || "var(--purple-400)",
      href: notif.href || "#",
      // For dedup — stable key across lang changes
      dedupKey: notif.dedupKey || null,
      time: "Baru saja",
      read: false,
    };

    set((state) => ({
      notifications: [newNotif, ...state.notifications],
      activePopups: [...(state.activePopups || []), newNotif]
    }));

    // Auto-clear popup after 5 seconds
    setTimeout(() => {
      set((state) => ({
        activePopups: (state.activePopups || []).filter(p => p.id !== id)
      }));
    }, 5000);
  },

  markAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    }));
  },

  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true }))
    }));
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id)
    }));
  },

  clearPopup: (id) => set((state) => ({
    activePopups: id
      ? (state.activePopups || []).filter(p => p.id !== id)
      : []
  }))
}));
