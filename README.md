# 🚀 SNAP (Smart Navigation & Productivity)

[![Next.js](https://img.shields.io/badge/Frontend-Next.js-black?style=flat&logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Database-Prisma_ORM-blue?style=flat&logo=prisma)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat&logo=mysql)](https://www.mysql.com/)
[![Supabase](https://img.shields.io/badge/Auth-Supabase-3ECF8E?style=flat&logo=supabase)](https://supabase.com/)
[![AI Powered](https://img.shields.io/badge/AI_Engine-Gemini_%7C_Vercel_AI-orange?style=flat)]()

**SNAP (Smart Navigation & Productivity)** adalah asisten produktivitas cerdas berbasis AI yang dirancang untuk membantu mahasiswa mengelola dua pilar utama kehidupan kampus: **Edukasi** dan **Finansial**. Sistem ini mengintegrasikan navigasi roadmap belajar dengan kesehatan ekonomi mahasiswa secara otomatis dalam satu platform terpusat.

---

## 👥 Tim Pengembang
- **Nelvin Claudius** (241110058)
- **Felicia Tania** (241110135)
- **Fredy Johnaphan** (241110459)
- **Alvred Andrew Anggrawhi** (241110524)

---

## 📌 Latar Belakang & Ide Proyek AI
**Masalah:** Mahasiswa sering mengalami *information overload* saat belajar dan kesulitan mengelola anggaran terbatas. Aplikasi belajar dan keuangan yang terpisah membuat mahasiswa sulit melihat hubungan antara beban akademik dan kapasitas finansial mereka.

**Solusi (SNAP):** Kami membangun ekosistem **Smart Economy** personal yang menggabungkan manajemen pembelajaran dan pengelolaan keuangan melalui tiga antarmuka dashboard utama yang saling terhubung.

---

## 🏗️ Struktur Dashboard Terintegrasi
Aplikasi SNAP dibagi menjadi tiga bagian utama untuk memastikan fokus pengguna tetap terjaga:

1. **Main Dashboard (Integrator):** Halaman utama yang menyatukan *insight* penting dari kedua modul (Ringkasan jadwal belajar & Status kesehatan keuangan harian).
2. **Dashboard: Universal Learning (Modul 1 & 2):** Fokus pada peningkatan akademik mahasiswa dengan 10 fitur AI untuk penyederhanaan materi dan perencanaan studi.
3. **Dashboard: Smart Economy (Modul 3):** Fokus pada pengelolaan finansial cerdas dengan 10 fitur AI untuk pencatatan otomatis dan prediksi pengeluaran.

---

## ✨ 20 Fitur Penting

### 📚 A. Universal Learning Dashboard (Fitur 1-10)
- [x] **1. AI Personalized Roadmap:** Menyusun jalur belajar harian berdasarkan topik apa pun dan tanggal ujian user.
- [x] **2. Complex Concept Explainer:** Menyederhanakan teori jurnal atau materi akademis yang rumit menjadi analogi sederhana.
- [x] **3. Smart Study Material Quiz:** Otomatis membuat kuis latihan berdasarkan unggahan PDF, DOCX, atau foto catatan tangan.
- [x] **4. AI Global Resource Finder:** Mencari referensi video atau artikel akademis gratis yang relevan secara otomatis.
- [x] **5. Document Multi-Summarizer:** Merangkum sumber belajar panjang menjadi poin-poin atau tabel perbandingan instan.
- [x] **6. AI Study Buddy:** Chatbot diskusi materi untuk latihan orasi, debat, atau tanya-jawab sebelum presentasi.
- [x] **7. Automated Flashcard Generator:** Mendeteksi istilah penting dalam catatan dan mengubahnya menjadi kartu hafalan otomatis.
- [x] **8. Academic Project Planner:** Membagi tugas besar (Skripsi/Makalah) menjadi langkah-langkah kecil dengan estimasi waktu.
- [x] **9. Writing & Logic Optimizer:** Mengecek esai mahasiswa, memperbaiki tata bahasa, dan memberikan saran penguatan argumen.
- [x] **10. Lecturer Audio-to-Notes:** Mengubah rekaman suara kuliah menjadi catatan terstruktur dalam format Markdown.

### 💰 B. Smart Economy Dashboard (Fitur 11-20)
- [x] **11. Natural Language Expense Input:** Mencatat transaksi hanya dengan mengetik kalimat biasa (misal: "Makan bakso 20rb").
- [x] **12. Auto-Categorization:** AI otomatis mengklasifikasikan pengeluaran ke kategori yang tepat (Utility, Food, Entertainment).
- [x] **13. Budget Burn-Rate Predictor:** Memprediksi tanggal saldo akan habis jika pola belanja user tidak berubah.
- [x] **14. Smart Saving Goal Advisor:** Menghitung sisa saldo harian yang harus disisihkan untuk membeli barang impian tertentu.
- [x] **15. Anomaly Spending Detection:** Peringatan dini jika terdapat pengeluaran yang jauh lebih tinggi dari rata-rata harian.
- [x] **16. Financial Sentiment Analysis:** Label otomatis pada profil pengeluaran bulanan (Hemat, Wajar, atau Boros).
- [x] **17. Smart Receipt Scanner (OCR + AI):** Input data pengeluaran otomatis hanya dengan memfoto struk belanja.
- [x] **18. Subscription Tracker & Alert:** Mendeteksi dan mengingatkan tagihan rutin (Netflix, Spotify, Kost) agar tidak terlewat.
- [x] **19. Daily Spending Limit AI:** Menghitung jatah maksimal uang jajan harian agar target tabungan tetap aman.
- [x] **20. Weekly Financial Report:** Narasi rangkuman mingguan mengenai kondisi kesehatan finansial user.

---

## 📅 Timeline & Agile Release Plan
* **Sprint 1:** Infrastructure, Auth, & Main Dashboard Core (Setup integrasi antar dashboard).
* **Sprint 2:** Smart Economy Dashboard - Basic (Fitur 11, 12, 19).
* **Sprint 3:** Universal Learning Dashboard - Basic (Fitur 2, 5, 6).
* **Sprint 4:** Universal Learning Dashboard - Advanced AI (Fitur 1, 3, 7, 10).
* **Sprint 5:** Smart Economy Dashboard - AI Analytics (Fitur 13, 14, 16, 17).
* **Sprint 6:** Full Integration & Final Deployment.

---

## 🛠️ Cara Menjalankan Aplikasi (Lokal)
1. **Ekstrak folder proyek** dan buka di *code editor* (VS Code).
2. **Install Dependencies:** `npm install`
3. **Jalankan Aplikasi:** `npm run dev`
4. Akses di browser: `http://localhost:3000`

> ⚠️ File `.env` dan konfigurasi database sudah disertakan dalam paket pengumpulan. Tidak perlu setup ulang.
