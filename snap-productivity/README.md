# SNAP — Smart Navigation And Productivity 🚀

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-316192?style=for-the-badge&logo=postgresql)
![Supabase](https://img.shields.io/badge/Supabase-Database_&_Hosting-3ECF8E?style=for-the-badge&logo=supabase)
![Vercel AI SDK](https://img.shields.io/badge/Vercel_AI_SDK-Gemini/Claude/GPT/DeepSeek-8A2BE2?style=for-the-badge)
![Spotify API](https://img.shields.io/badge/Spotify-API_Integration-1DB954?style=for-the-badge&logo=spotify)

**SNAP (Smart Navigation And Productivity)** adalah ekosistem AI personal yang mengintegrasikan manajemen pembelajaran (akademik) dan pengelolaan keuangan (finansial) mahasiswa ke dalam satu platform terpadu.

> [!NOTE]
> Aplikasi Produksi dapat diakses di: **[https://snap.vownverse.com/](https://snap.vownverse.com/)**

---

## 🏗️ Struktur Aplikasi Terintegrasi

Aplikasi SNAP dibagi menjadi tiga pilar utama untuk membantu produktivitas harian mahasiswa:
1. **Main Dashboard (Integrator)**: Halaman utama yang memadukan status akademik (streak belajar, jadwal hari ini) dan status finansial (sisa saldo, batas uang jajan harian).
2. **Universal Learning Dashboard**: Hub akademik dengan **10 Fitur AI** untuk mempermudah pemahaman materi, perencanaan studi, dan pembuatan tugas.
3. **Smart Economy Dashboard**: Hub finansial dengan **10 Fitur AI** untuk pencatatan transaksi cerdas, deteksi anomali, pelacak langganan, dan laporan mingguan.

---

## 🗺️ Panduan Penggunaan Aplikasi (Step-by-Step Flow)

Berikut adalah urutan langkah demi langkah perjalanan pengguna (*user journey*) di SNAP dari awal halaman depan hingga ke seluruh fitur pendukungnya:

### Langkah 1: Landing Page & Autentikasi Keamanan
1. **Landing Page**: Ketika pengguna pertama kali mengakses situs web, mereka akan disuguhkan dengan halaman beranda berdesain modern, gelap, dan dihiasi efek kaca (*glassmorphism*). Halaman ini merangkum nilai utama aplikasi dan mengenalkan tim pengembang.
2. **Registrasi Akun Baru**: Pengguna mengklik tombol **"Mulai Gratis"**. Mereka wajib mengisi nama, email, NIM, fakultas, dan password.
3. **Verifikasi OTP Email**: Sistem keamanan SNAP akan mengirimkan kode OTP secara otomatis ke email pengguna (menggunakan Nodemailer/Resend). Pengguna harus memasukkan kode OTP tersebut untuk mengaktifkan akun.
4. **Login**: Setelah terverifikasi, pengguna masuk menggunakan email dan password untuk masuk ke dashboard utama.

---

### Langkah 2: Main Dashboard (Pusat Kendali)
Setelah login, pengguna masuk ke Dashboard Utama yang menyajikan ringkasan instan dari seluruh modul:
1. **Widget Finansial**: Menampilkan saldo dompet saat ini, sisa anggaran bulanan, dan batas maksimal pengeluaran harian.
2. **Widget Akademik**: Menampilkan *streak* belajar (berturut-turut), roadmap aktif, dan tugas/jadwal belajar untuk hari ini.
3. **Zustand Global Store & Coins**: Pengguna dapat melihat total **SNAP Coins** mereka di kanan atas. Koin ini diperoleh dengan menyelesaikan tugas belajar dan kuis.
4. **Fitur Global (Top Bar)**:
   * **AI Model Selector (Grok/Gemini/Claude/GPT/DeepSeek)**: Pengguna bebas memilih model kecerdasan buatan mana yang ingin digunakan sebagai mesin pendorong fitur AI di SNAP secara dinamis.
   * **SNAP Spotify Player Widget**: Pengguna dapat menghubungkan akun Spotify mereka melalui menu **Connected Identities** (menggunakan OAuth resmi). Setelah terhubung, pengguna bisa:
     * Menempelkan link playlist Spotify pribadi mereka di Topbar.
     * Memutar musik secara langsung dengan kontrol Iframe.
     * Menikmati musik di latar belakang (*background play*) karena player tidak akan mati/di-unmount meskipun popout ditutup.
     * Memantau lagu yang sedang diputar di akun mereka secara otomatis.

---

### Langkah 3: Menjelajahi Universal Learning Dashboard (Akademik)
Pengguna dapat masuk ke menu **Learning** di sidebar untuk mengakses **10 fitur akademik berbasis AI**:

1. **AI Personalized Roadmap**: Pengguna memasukkan topik studi (misal: "Belajar Machine Learning") dan tanggal target ujian. AI akan merancang silabus langkah-demi-langkah per hari yang terintegrasi langsung ke kalender jadwal harian pengguna.
2. **Complex Concept Explainer**: Menyederhanakan teori yang rumit dari PDF/Jurnal ke dalam analogi yang sangat mudah dipahami berdasarkan tingkat pemahaman (SD, SMP, Kuliah) dan 3 bahasa pilihan (Indonesia, Inggris, Mandarin).
3. **Smart Study Material Quiz**: Pengguna mengunggah catatan kuliahan (PDF, DOCX, atau Gambar Struk/Foto Papan Tulis). AI akan mendeteksi konten tersebut dan menghasilkan kuis pilihan ganda interaktif lengkap dengan sistem penilaian. Menyelesaikan kuis akan memberikan hadiah **+15 SNAP Coins**.
4. **AI Global Resource Finder**: Mesin pencari akademik khusus. Pengguna mengetik kata kunci materi, dan sistem akan langsung melakukan pencarian referensi dari web, video YouTube yang relevan, dan artikel Wikipedia terpercaya secara terintegrasi (seperti Google Search mini).
5. **Document Multi-Summarizer**: Meringkas dokumen panjang menjadi intisari, tabel perbandingan konsep, atau rangkuman singkat dalam hitungan detik.
6. **AI Study Buddy**: Ruang obrolan diskusi interaktif di mana AI bertindak sebagai teman belajar untuk menguji pemahaman Anda, melakukan debat argumen, atau menyimulasikan sesi tanya-jawab sebelum sidang/presentasi.
7. **Automated Flashcard Generator**: Ekstraksi otomatis kata-kata kunci dan glosarium penting dari dokumen catatan Anda menjadi kartu hafalan interaktif dua sisi (pertanyaan di depan, jawaban di belakang). Menguasai sebuah flashcard memberi hadiah **+2 SNAP Coins**.
8. **Academic Project Planner**: Membagi proyek besar akademik (seperti skripsi atau makalah kelompok) menjadi subtugas-subtugas terstruktur dengan skala prioritas dan estimasi waktu selesai.
9. **Writing & Logic Optimizer**: Alat pemeriksa tulisan ilmiah. AI akan mendeteksi kesalahan tata bahasa, memperbaiki alur logika penulisan, dan memberikan rekomendasi penguatan kutipan akademis.
10. **Lecturer Audio-to-Notes**: Mengunggah rekaman suara dosen saat menjelaskan materi kuliahan, dan AI akan mentranskripsinya secara otomatis serta menyusunnya menjadi ringkasan catatan berformat Markdown rapi yang siap dibaca.

---

### Langkah 4: Menjelajahi Smart Economy Dashboard (Finansial)
Pengguna dapat beralih ke menu **Economy** di sidebar untuk memantau kesehatan keuangan mereka dengan **10 fitur finansial berbasis AI**:

11. **Natural Language Expense Input**: Pengguna dapat mencatat pengeluaran secara cepat hanya dengan mengetik pesan kasual (misal: *"beli seblak 15 ribu"* atau *"bayar laundry 20000"*). AI NLP akan langsung memproses nilai nominalnya.
12. **Auto-Categorization**: Secara otomatis mengklasifikasikan pesan NLP tadi ke dalam kategori yang sesuai (Makanan, Transportasi, Hiburan, Pendidikan, dll) tanpa input manual.
13. **Budget Burn-Rate Predictor**: Grafik interaktif (ditenagai Recharts) yang mendeteksi rata-rata pengeluaran harian dan memproyeksikan tanggal pasti kapan saldo dompet Anda akan habis jika pola belanja tidak dikendalikan.
14. **Smart Saving Goal Advisor**: Membantu mewujudkan target impian Anda (misal: membeli laptop baru). AI akan menganalisis sisa saldo bulanan Anda dan menyarankan berapa banyak uang yang harus ditabung setiap harinya.
15. **Anomaly Spending Detection**: Pendeteksi pengeluaran di luar kewajaran. Sistem akan memberikan peringatan visual jika ada pengeluaran harian tunggal yang melonjak tinggi melebihi batas rata-rata transaksi bulanan.
16. **Financial Sentiment Analysis**: AI membaca seluruh data pengeluaran bulanan dan memberikan sentimen psikologi keuangan berupa label (*Boros*, *Wajar*, atau *Hemat*) untuk mengevaluasi perilaku konsumtif pengguna.
17. **Smart Receipt Scanner (OCR + AI)**: Cukup memfoto struk belanja fisik Anda di supermarket. AI akan langsung memindai struk, mengekstrak daftar barang, harga, tanggal transaksi, dan menambahkannya secara instan ke catatan pengeluaran Anda.
18. **Subscription Tracker & Alert**: Mengelola pengeluaran langganan digital bulanan (seperti Spotify, Netflix, YouTube Premium). Sistem akan memantau tanggal jatuh tempo dan mengirimkan notifikasi pengingat sebelum saldo terpotong.
19. **Daily Spending Limit AI**: Menganalisis pendapatan, target tabungan, dan pengeluaran wajib untuk menghitung batas aman uang jajan harian agar pengguna tidak mengalami krisis keuangan di akhir bulan.
20. **Weekly Financial Report**: Tombol generator laporan mingguan. AI akan menganalisis tren transaksi Anda selama satu minggu terakhir dan menuliskan ulasan kesehatan finansial Anda secara deskriptif layaknya konsultan keuangan pribadi.

---

### Langkah 5: Connected Identities & Wallet Gamification
* **Connected Identities Page**: Halaman khusus di bawah pengaturan profil di mana pengguna dapat mengelola koneksi akun mereka ke pihak ketiga (Spotify). Status koneksi ditampilkan dengan lencana visual hijau jika terhubung dan abu-abu jika belum.
* **Wallet & Coins Store**: Tempat di mana pengguna dapat melihat rincian riwayat perolehan **SNAP Coins** mereka, serta menggunakan koin tersebut untuk "Membeli" keringanan atau hadiah fiktif akademik guna menjaga motivasi belajar tetap tinggi.

---

## 💻 Tech Stack yang Digunakan

Aplikasi SNAP dibangun menggunakan kombinasi teknologi modern berskala industri untuk memastikan performa yang cepat, aman, dan responsif:

* **Framework Utama**: [Next.js 16.2.4](https://nextjs.org/) (App Router) & [React 19.2.4](https://react.dev/)
* **Gaya & Layout**: [Tailwind CSS v4](https://tailwindcss.com/) dengan kombinasi Vanilla CSS untuk menangani animasi mikro (*micro-animations*) dan efek transisi yang halus.
* **State Management**: [Zustand v5.0.12](https://github.com/pmndrs/zustand) (mengelola status global seperti timer fokus, data Spotify, bahasa aktif, dan SNAP Coins).
* **Database & ORM**: PostgreSQL (dihosting di Supabase) dengan [Prisma ORM v7.8.0](https://www.prisma.io/).
* **Autentikasi**: Custom JWT-based Authentication menggunakan library [Jose v6.2.3](https://github.com/panva/jose) dan [Bcrypt.js v3.0.3](https://github.com/dcodeIO/bcrypt.js) untuk enkripsi password yang aman. Rute dilindungi di level server menggunakan Next.js Middleware.
* **Mesin AI (AI Engine)**: [Vercel AI SDK v6.0.168](https://sdk.vercel.ai/) terintegrasi dengan model **Google Gemini AI**, **Anthropic Claude**, **OpenAI GPT**, dan **DeepSeek V3** secara dinamis.
* **Grafik Finansial**: [Recharts v3.8.1](https://recharts.org/) untuk visualisasi keuangan interaktif.
* **Email & Kode Verifikasi**: [Nodemailer v8.0.11](https://nodemailer.com/) untuk pengiriman kode verifikasi OTP akun baru.
* **Integrasi Musik**: **Spotify API** (OAuth dan dynamic currently playing endpoint) terintegrasi dengan player Iframe interaktif di Topbar.

---

## 🛠️ Cara Menjalankan Aplikasi secara Lokal

Variabel lingkungan `.env`, konfigurasi database, dan semua file pendukung sudah terintegrasi rapi. Berikut cara menjalankannya di komputer Anda:

### 1. Prasyarat
Pastikan komputer Anda sudah terinstal [Node.js](https://nodejs.org/) (versi 18 atau lebih baru).

### 2. Instalasi Dependensi
Buka terminal di dalam direktori folder `snap-productivity`, lalu jalankan:
```bash
npm install
```

### 3. Generate Prisma Client
Pastikan database client disinkronkan dengan skema database PostgreSQL Supabase:
```bash
npx prisma generate
```

### 4. Jalankan Server Pengembangan
Jalankan server lokal dengan perintah:
```bash
npm run dev
```
Setelah server aktif, buka browser Anda dan akses:
**`http://localhost:3000`**

---

**SNAP** — Dikembangkan dengan dedikasi penuh oleh **The Executive Board** 🚀
* Nelvin Claudius — Main Developer
* Fredy Johnaphan — Bug Management
* Felicia Tania — Designer Specialist
* Alvred Andrew Anggrawhi — Inspiration & Editor
