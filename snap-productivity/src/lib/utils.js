import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatRelativeTime(date, lang = "EN") {
  const now = new Date();
  const target = new Date(date);
  const diff = target.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (lang === "EN") {
    if (days === 0) return "Today";
    if (days === 1) return "Tomorrow";
    if (days === -1) return "Yesterday";
    if (days > 0) return `${days} days left`;
    return `${Math.abs(days)} days ago`;
  } else if (lang === "ZH") {
    if (days === 0) return "今天";
    if (days === 1) return "明天";
    if (days === -1) return "昨天";
    if (days > 0) return `还有 ${days} 天`;
    return `${Math.abs(days)} 天前`;
  } else {
    if (days === 0) return "Hari ini";
    if (days === 1) return "Besok";
    if (days === -1) return "Kemarin";
    if (days > 0) return `${days} hari lagi`;
    return `${Math.abs(days)} hari lalu`;
  }
}

export function getGreeting(lang = "EN") {
  const hour = new Date().getHours();
  if (lang === "EN") {
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  } else if (lang === "ZH") {
    if (hour < 12) return "早上好";
    if (hour < 17) return "下午好";
    return "晚上好";
  } else {
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  }
}

export function calculateBurnRate(currentBalance, dailySpending) {
  if (dailySpending <= 0) return Infinity;
  return Math.floor(currentBalance / dailySpending);
}
