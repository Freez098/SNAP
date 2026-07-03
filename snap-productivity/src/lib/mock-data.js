// Mock data for SNAP application demo

export const mockUser = {
  name: "Nelvin Claudius",
  nim: "241110058",
  faculty: "Ilmu Komputer",
  avatar: null,
  balance: 1_250_000,
  monthlyBudget: 2_000_000,
};

export const mockStudyRoadmap = [
  {
    id: 1,
    topic: "Algoritma & Struktur Data",
    examDate: "2026-05-20",
    totalDays: 30,
    completedDays: 18,
    dailyTasks: [
      { day: 1, title: "Review Big-O Notation",        done: true  },
      { day: 2, title: "Linked List & Stack Practice", done: true  },
      { day: 3, title: "Binary Tree Traversal",        done: false },
      { day: 4, title: "Graph BFS & DFS",              done: false },
    ],
  },
  {
    id: 2,
    topic: "Basis Data Lanjut",
    examDate: "2026-05-28",
    totalDays: 25,
    completedDays: 8,
    dailyTasks: [
      { day: 1, title: "Review Normalisasi 1NF–3NF",   done: true  },
      { day: 2, title: "Query JOIN & Subquery",        done: true  },
      { day: 3, title: "Stored Procedure & Trigger",   done: false },
    ],
  },
];

export const mockFlashcards = [
  { id: 1, front: "Apa itu Big-O Notation?",           back: "Notasi untuk menggambarkan kompleksitas waktu/ruang algoritma dalam skenario terburuk.", topic: "Algoritma" },
  { id: 2, front: "Apa perbedaan Stack dan Queue?",    back: "Stack: LIFO (Last In First Out). Queue: FIFO (First In First Out).", topic: "Algoritma"  },
  { id: 3, front: "Apa itu Normalisasi Database?",     back: "Proses mengorganisir atribut relasi untuk meminimalkan redundansi data.", topic: "Basis Data" },
];

export const mockProjects = [
  {
    id: "1",
    title: "Skripsi: Sistem Rekomendasi Berbasis Collaborative Filtering",
    deadline: "2026-08-01",
    progress: 35,
    steps: [
      { id: 1, title: "Studi Literatur & Pengumpulan Referensi",      estimatedHours: 10, done: true  },
      { id: 2, title: "Penyusunan Proposal Bab 1-3",                   estimatedHours: 15, done: true  },
      { id: 3, title: "Pengumpulan & Pre-processing Dataset",          estimatedHours: 8,  done: false },
      { id: 4, title: "Implementasi Model Collaborative Filtering",    estimatedHours: 20, done: false },
      { id: 5, title: "Evaluasi Model (RMSE, Precision@K)",            estimatedHours: 6,  done: false },
      { id: 6, title: "Penulisan Bab 4 Hasil & Pembahasan",            estimatedHours: 12, done: false },
      { id: 7, title: "Revisi & Sidang Skripsi",                      estimatedHours: 8,  done: false },
    ],
  },
  {
    id: "2",
    title: "Makalah: Analisis Keamanan JWT di REST API",
    deadline: "2026-05-15",
    progress: 70,
    steps: [
      { id: 1, title: "Riset Kerentanan JWT (alg:none, weak secret)",  estimatedHours: 4,  done: true  },
      { id: 2, title: "Setup Environment & Tools (Burp Suite)",        estimatedHours: 3,  done: true  },
      { id: 3, title: "Simulasi Serangan & Dokumentasi",               estimatedHours: 6,  done: true  },
      { id: 4, title: "Penulisan Makalah (Pendahuluan – Metode)",      estimatedHours: 5,  done: false },
      { id: 5, title: "Penulisan Hasil Analisis & Kesimpulan",         estimatedHours: 4,  done: false },
    ],
  },
];

export const mockExpenses = [
  { id: 1,  emoji: "🍽️", description: "Makan Siang + Es Teh",     category: "Food",          amount: 22_000, date: "2026-04-26" },
  { id: 2,  emoji: "🛵", description: "Gojek ke Kampus",           category: "Transport",     amount: 15_000, date: "2026-04-26" },
  { id: 3,  emoji: "☕", description: "Kopi Kenangan Americano",    category: "Food",          amount: 28_000, date: "2026-04-25" },
  { id: 4,  emoji: "📚", description: "Fotokopi Modul Kuliah",      category: "Education",     amount: 12_000, date: "2026-04-25" },
  { id: 5,  emoji: "🍱", description: "Nasi Padang",               category: "Food",          amount: 20_000, date: "2026-04-24" },
  { id: 6,  emoji: "⚡", description: "Token Listrik Kos",          category: "Utility",       amount: 100_000, date: "2026-04-24" },
  { id: 7,  emoji: "🎮", description: "Steam — Indie Game",        category: "Entertainment", amount: 45_000, date: "2026-04-23" },
  { id: 8,  emoji: "🍜", description: "Indomie + Telor di Kantin", category: "Food",          amount: 11_000, date: "2026-04-23" },
];

export const mockSubscriptions = [
  { id: 1, name: "Spotify Premium",  amount: 54_990, nextBilling: "2026-05-05", icon: "🎵", status: "active" },
  { id: 2, name: "Netflix",          amount: 54_000, nextBilling: "2026-05-12", icon: "🎬", status: "active" },
  { id: 3, name: "Notion Plus",      amount: 60_000, nextBilling: "2026-05-20", icon: "📝", status: "active" },
];

export const mockSavingGoals = [
  { id: 1, name: "Laptop Baru",        target: 8_000_000, saved: 3_200_000, deadline: "2026-09-01", emoji: "💻" },
  { id: 2, name: "Liburan Bali",       target: 2_500_000, saved: 900_000,   deadline: "2026-12-01", emoji: "🏝️" },
  { id: 3, name: "Emergency Fund",     target: 5_000_000, saved: 4_100_000, deadline: "2026-07-01", emoji: "🛡️" },
];

export const mockWeeklySpending = [
  { day: "Sen", amount: 47_000  },
  { day: "Sel", amount: 112_000 },
  { day: "Rab", amount: 33_000  },
  { day: "Kam", amount: 156_000 },
  { day: "Jum", amount: 88_000  },
  { day: "Sab", amount: 65_000  },
  { day: "Min", amount: 22_000  },
];

export const mockCategoryBreakdown = [
  { category: "Food",          amount: 81_000,  pct: 32, color: "#f97316" },
  { category: "Utility",       amount: 100_000, pct: 40, color: "#8b5cf6" },
  { category: "Transport",     amount: 15_000,  pct: 6,  color: "#10b981" },
  { category: "Entertainment", amount: 45_000,  pct: 18, color: "#ec4899" },
  { category: "Education",     amount: 12_000,  pct: 4,  color: "#3b82f6" },
];

export const mockAIInsights = [
  {
    id: 1,
    type: "celebration",
    icon: "🎯",
    message: "Mantap! Pengeluaran minggu ini 12% lebih rendah dari minggu lalu. Pertahankan tren hematmu!",
  },
  {
    id: 2,
    type: "warning",
    icon: "⚠️",
    message: "Pengeluaran kategori Food sudah 32% dari total anggaran. Coba masak sendiri untuk hari Sabtu.",
  },
  {
    id: 3,
    type: "tip",
    icon: "💡",
    message: "Dengan pola belanja saat ini, kamu bisa menabung ~Rp 450.000 ekstra bulan ini untuk goal laptop.",
  },
];

export const categoryColors = {
  Food:          "#f97316",
  Housing:       "#8b5cf6",
  Entertainment: "#ec4899",
  Education:     "#3b82f6",
  Transport:     "#10b981",
  Utility:       "#f59e0b",
  Other:         "#6b7280",
};

export const categoryEmojis = {
  Food:          "🍽️",
  Housing:       "🏠",
  Entertainment: "🎮",
  Education:     "📚",
  Transport:     "🛵",
  Utility:       "⚡",
  Other:         "📦",
};
