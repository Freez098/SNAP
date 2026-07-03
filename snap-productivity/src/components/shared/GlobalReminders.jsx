"use client";
import { useEffect, useRef } from "react";
import { useNotificationStore } from "@/store/notification-store";
import { AlertTriangle, GraduationCap, Calendar, Zap } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function GlobalReminders() {
  const { addNotification } = useNotificationStore();
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    if (hasCheckedRef.current) return;
    hasCheckedRef.current = true;

    const timer = setTimeout(() => {
      checkDailyLimit();
      checkStudyDeadlines();
      checkCurrentSchedule();
    }, 2000);

    const interval = setInterval(() => {
      checkCurrentSchedule();
    }, 30000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  async function checkDailyLimit() {
    try {
      const res = await fetch("/api/economy/analytics");
      if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const json = await res.json();
        const todaySpent = json.weeklySpending?.length > 0
          ? json.weeklySpending[json.weeklySpending.length - 1].amount : 0;
        const limit = json.dailyLimit || 50000;

        if (todaySpent >= limit * 0.8) {
          const isOver = todaySpent > limit;
          const dedupKey = isOver ? "limit.over" : "limit.warn";
          const titleKey = isOver ? "limit.over.title" : "limit.warn.title";
          const descKey  = isOver ? "limit.over.desc"  : "limit.warn.desc";
          const params   = isOver
            ? { amount: formatCurrency(todaySpent - limit) }
            : { pct: Math.round((todaySpent / limit) * 100) };

          const currentNotifs = useNotificationStore.getState().notifications;
          const exists = currentNotifs.some(n => n.dedupKey === dedupKey);
          if (!exists) {
            addNotification({ titleKey, descKey, titleParams: params, descParams: params, dedupKey,
              icon: AlertTriangle, color: isOver ? "var(--rose-400)" : "var(--amber-400)", href: "/economy/daily-limit" });
          }
        }
      }
    } catch (err) { console.error("Daily limit reminder error:", err); }
  }

  async function checkStudyDeadlines() {
    try {
      const res = await fetch("/api/learning/roadmap");
      if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const data = await res.json();
        const roadmaps = data.roadmaps || [];

        roadmaps.forEach(roadmap => {
          const examDate = new Date(roadmap.examDate);
          const today = new Date();
          const diffDays = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));

          if (diffDays <= 3 && diffDays >= 0) {
            const isExamDay = diffDays === 0;
            const dedupKey = `study.${roadmap.id || roadmap.topic}.${isExamDay ? "exam" : "near"}`;
            const titleKey = isExamDay ? "study.exam.title" : "study.near.title";
            const descKey  = isExamDay ? "study.exam.desc"  : "study.near.desc";
            const params   = isExamDay ? { topic: roadmap.topic } : { topic: roadmap.topic, days: diffDays };

            const currentNotifs = useNotificationStore.getState().notifications;
            const exists = currentNotifs.some(n => n.dedupKey === dedupKey);
            if (!exists) {
              addNotification({ titleKey, descKey, titleParams: params, descParams: params, dedupKey,
                icon: isExamDay ? Zap : GraduationCap,
                color: isExamDay ? "var(--emerald-400)" : "var(--purple-400)", href: "/learning/roadmap" });
            }
          }
        });
      }
    } catch (err) { console.error("Study reminder error:", err); }
  }

  async function checkCurrentSchedule() {
    try {
      const res = await fetch("/api/learning/schedule?t=" + Date.now());
      if (res.ok && res.headers.get("content-type")?.includes("application/json")) {
        const data = await res.json();
        const schedules = data.schedules || [];

        const today = new Date();
        const y = today.getFullYear();
        const mo = String(today.getMonth() + 1).padStart(2, "0");
        const d = String(today.getDate()).padStart(2, "0");
        const todayStr = `${y}-${mo}-${d}`;

        const todaySchedule = schedules.find(s => {
          const sDate = new Date(s.date);
          const sy = sDate.getFullYear();
          const sm = String(sDate.getMonth() + 1).padStart(2, "0");
          const sd = String(sDate.getDate()).padStart(2, "0");
          return `${sy}-${sm}-${sd}` === todayStr;
        });

        if (todaySchedule?.items) {
          const currentH = today.getHours();
          const currentMins = today.getMinutes();
          const currentTotalMinutes = currentH * 60 + currentMins;

          todaySchedule.items.forEach(item => {
            if (!item.done) {
              const [iH, iM] = item.time.split(":").map(Number);
              const itemTotalMinutes = iH * 60 + iM;
              const diff = currentTotalMinutes - itemTotalMinutes;

              if (diff >= 0 && diff % 15 === 0) {
                const parseCategory = (taskStr) => {
                  if (!taskStr) return { category: "Resting", displayTask: "+ Resting" };
                  const full = taskStr.match(/^\[([^\]]+)\]\s*([^|]+)/);
                  if (full) return { category: full[1], displayTask: full[2].trim() };
                  const simple = taskStr.match(/^\[([^\]]+)\]\s*(.*)$/);
                  if (simple) return { category: simple[1], displayTask: simple[2].trim() };
                  return { category: "Resting", displayTask: taskStr };
                };

                const { category, displayTask } = parseCategory(item.task);
                if (category !== "Resting" || displayTask !== "+ Resting") {
                  const isOnTime = diff === 0;
                  const titleKey = isOnTime ? "schedule.now.title" : "schedule.late.title";
                  const descKey  = isOnTime ? "schedule.now.desc"  : "schedule.late.desc";
                  const params   = isOnTime
                    ? { task: displayTask, time: item.time }
                    : { task: displayTask, time: item.time, diff };
                  // Dedup by task+time+diff bucket (so each 15m interval is unique)
                  const dedupKey = `schedule.${item.time}.${displayTask}.${diff}`;

                  const currentNotifs = useNotificationStore.getState().notifications;
                  const exists = currentNotifs.some(n => n.dedupKey === dedupKey);
                  if (!exists) {
                    useNotificationStore.getState().addNotification({
                      titleKey, descKey, titleParams: params, descParams: params, dedupKey,
                      icon: Calendar,
                      color: isOnTime ? "var(--purple-400)" : "var(--rose-400)",
                      href: `/learning/schedule?date=${todayStr}`
                    });
                  }
                }
              }
            }
          });
        }
      }
    } catch (err) { console.error("Schedule reminder error:", err); }
  }

  return null;
}
