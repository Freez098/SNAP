# API Documentation — SNAP (Smart Navigation And Productivity) 🚀

Dokumentasi ini merangkum seluruh endpoint backend berbasis **Next.js 16 Route Handlers** yang terhubung ke database **PostgreSQL (Supabase)** melalui **Prisma ORM**. 

---

## 🔒 Sistem Autentikasi & Keamanan Global
Semua rute di luar rute publik dilindungi oleh middleware keamanan (`src/middleware.js`). 
* Autentikasi menggunakan cookie HTTP-Only bernama `snap_token` berisi JWT terenkripsi.
* Perlindungan IDOR (Insecure Direct Object Reference) diterapkan di semua endpoint dengan cara memverifikasi kepemilikan data langsung dari `userId` yang didekripsi dari JWT, bukan berdasarkan parameter ID yang dikirim client.
* Parameter SQL terlindung dari SQL Injection secara bawaan menggunakan kueri berparameter (*parameterized queries*) dari Prisma ORM.

---

## 📂 Daftar Endpoint Lengkap Berdasarkan Kategori

### 🔑 1. Autentikasi & Sesi Pengguna (`/api/auth/*`)
Endpoint untuk mengelola pendaftaran, masuk, verifikasi, dan reset kata sandi:

* **`POST /api/auth/register`**
  * **Fungsi**: Mendaftarkan pengguna baru dan mengirim kode OTP ke email.
  * **Input Body**: `{ name, email, password, nim, faculty }`
  * **Output**: Status registrasi dan instruksi verifikasi OTP.
* **`POST /api/auth/verify`**
  * **Fungsi**: Memverifikasi kode OTP yang dikirim ke email untuk mengaktifkan akun.
  * **Input Body**: `{ email, code }`
  * **Output**: Status verifikasi sukses.
* **`POST /api/auth/login`**
  * **Fungsi**: Memverifikasi kata sandi (menggunakan `bcrypt.compare`) dan memberikan cookie sesi HTTP-Only JWT.
  * **Input Body**: `{ email, password }`
  * **Output**: Cookie `snap_token` dan detail profil user.
* **`POST /api/auth/logout`**
  * **Fungsi**: Menghapus cookie sesi `snap_token` untuk keluar.
  * **Output**: Status logout sukses.
* **`GET /api/auth/me`**
  * **Fungsi**: Mengembalikan data profil lengkap pengguna yang sedang aktif berdasarkan JWT.
  * **Output**: `{ id, name, email, nim, faculty, balance, snapCoins, ... }`
* **`POST /api/auth/forgot-password`**
  * **Fungsi**: Mengirim email instruksi reset password berisi token/OTP keamanan.
  * **Input Body**: `{ email }`
* **`POST /api/auth/reset-password`**
  * **Fungsi**: Menyetel ulang kata sandi pengguna dengan password baru.
  * **Input Body**: `{ email, code, newPassword }`

---

### 👤 2. Pengaturan Pengguna (`/api/user/*`)
* **`POST /api/user/update`**
  * **Fungsi**: Memperbarui nama, foto avatar, NIM, atau fakultas di profil pengguna.
  * **Input Body**: `{ name, avatar, nim, faculty }`

---

### 📚 3. Pembelajaran Akademik (`/api/learning/*`)
Endpoint untuk melayani 10 fitur akademik cerdas:

* **`POST /api/learning/activity`**
  * **Fungsi**: Mencatat keaktifan belajar harian untuk menghitung *streak* belajar beruntun.
  * **Output**: `{ studyStreak, lastStudyDate }`
* **`GET /api/learning/roadmap`**
  * **Fungsi**: Mengambil seluruh daftar roadmap belajar mandiri yang dimiliki pengguna.
* **`POST /api/learning/roadmap`**
  * **Fungsi**: Menghasilkan roadmap studi harian secara instan menggunakan Gemini AI berdasarkan topik ujian.
  * **Input Body**: `{ topic, examDate }`
* **`GET /api/learning/schedule`**
  * **Fungsi**: Mengambil kalender tugas dan jadwal belajar harian pengguna.
* **`GET /api/learning/flashcards`**
  * **Fungsi**: Mengambil daftar flashcard belajar milik pengguna.
* **`POST /api/learning/flashcards`**
  * **Fungsi**: Membuat kumpulan kartu hafalan (flashcards) otomatis dari teks catatan.
  * **Input Body**: `{ content }`
* **`GET /api/learning/audio-notes`**
  * **Fungsi**: Mengambil daftar transkrip rekaman suara kuliah.
* **`POST /api/learning/audio-notes`**
  * **Fungsi**: Menyimpan berkas transkrip audio dosen beserta ringkasan Markdown buatan AI.
  * **Input Body**: `{ title, rawTranscript, aiSummary }`

---

### 📁 4. Rencana Proyek Studi (`/api/planner/*`)
Endpoint untuk memecah proyek besar (tugas akhir/skripsi) menjadi tugas terstruktur:

* **`GET /api/planner`**
  * **Fungsi**: Mengambil daftar rencana proyek studi pengguna.
* **`POST /api/planner`**
  * **Fungsi**: Membuat proyek studi baru dengan tahapan terperinci dari AI.
  * **Input Body**: `{ title, description }`
* **`POST /api/planner/steps`**
  * **Fungsi**: Mengupdate status penyelesaian subtugas/langkah proyek.
  * **Input Body**: `{ stepId, isCompleted }`

---

### 💰 5. Pengelolaan Keuangan & Dompet (`/api/economy/*`)
Endpoint untuk melayani 10 fitur finansial cerdas:

* **`GET /api/economy/user`**
  * **Fungsi**: Mengambil saldo uang, anggaran bulanan, dan batas uang jajan harian.
* **`POST /api/economy/user`**
  * **Fungsi**: Memperbarui anggaran bulanan (`monthlyBudget`) dan batas belanja harian (`dailyLimit`).
  * **Input Body**: `{ monthlyBudget, dailyLimit, balance }`
* **`GET /api/economy/expenses`**
  * **Fungsi**: Mengambil seluruh riwayat pengeluaran dan transaksi keuangan pengguna.
* **`POST /api/economy/expenses`**
  * **Fungsi**: Mencatat transaksi pengeluaran baru. Mendukung deteksi kalimat NLP (misal: *"beli buku 45rb"*) dan otomatisasi kategori.
  * **Input Body**: `{ amount, category, description, isNlp }`
* **`DELETE /api/economy/expenses`**
  * **Fungsi**: Menghapus catatan transaksi pengeluaran tertentu.
* **`GET /api/economy/analytics`**
  * **Fungsi**: Mengambil analisis statistik pengeluaran mingguan, anomali saldo, dan sentimen pengeluaran finansial.
* **`GET /api/economy/goals`**
  * **Fungsi**: Mengambil daftar target tabungan (*saving goals*) pengguna.
* **`POST /api/economy/goals`**
  * **Fungsi**: Menambahkan target tabungan baru untuk barang impian.
  * **Input Body**: `{ title, targetAmount, deadline }`
* **`GET /api/economy/subscriptions`**
  * **Fungsi**: Mengambil daftar tagihan berlangganan rutin.
* **`POST /api/economy/subscriptions`**
  * **Fungsi**: Mencatat tagihan langganan baru (Netflix, kost, dll) beserta pengingat jatuh tempo.
  * **Input Body**: `{ name, amount, billingCycle, nextBillingDate }`
* **`GET /api/economy/report`**
  * **Fungsi**: Menggunakan AI untuk menarasikan ulasan mingguan kondisi dompet pengguna secara deskriptif.
* **`POST /api/economy/rewards`**
  * **Fungsi**: Menambahkan atau mengurangi **SNAP Coins** berdasarkan aksi pengguna (misal: *+15 koin* dari menyelesaikan kuis, *-koin* untuk menukar *reward*).
  * **Input Body**: `{ actionType, coinsDelta }`

---

### ⏱️ 6. Fokus Timer & Asisten AI (`/api/focus/*`)
Endpoint untuk memantau sesi fokus belajar dan companion virtual:

* **`POST /api/focus/companion`**
  * **Fungsi**: Mengirimkan status sesi fokus (START, DISTRACTED, COMPLETED) ke model LLM terpilih untuk mendapatkan respons teman belajar virtual secara *real-time*.
  * **Input Body**: `{ focus_mode_type, current_task, session_state, elapsed_time, distraction_count, modelId }`
* **`GET /api/focus/complete`**
  * **Fungsi**: Mengambil data riwayat sesi fokus dan daftar tugas akademik tertunda.
* **`POST /api/focus/complete`**
  * **Fungsi**: Menyimpan sesi fokus yang telah berhasil diselesaikan ke database dan memberikan hadiah SNAP Coins.
  * **Input Body**: `{ coinsEarned, modeType, taskName, durationSeconds, distractionCount, associatedTaskId }`

---

### 🤖 7. Pembantu Kecerdasan Buatan Umum (`/api/*`)
* **`POST /api/generate`**
  * **Fungsi**: Memproses permintaan AI serbaguna (seperti merangkum teks, menyederhanakan konsep rumit, dan optimalisasi tata bahasa/logika).
  * **Input Body**: `{ action, text, context, option }`
* **`POST /api/chat`**
  * **Fungsi**: Mengirimkan pesan chat ke model LLM untuk fitur AI Study Buddy.
  * **Input Body**: `{ messages, modelId }`
* **`GET /api/chat/conversations`** & **`POST /api/chat/conversations`**
  * **Fungsi**: Mengelola daftar riwayat obrolan dengan asisten belajar virtual.
* **`GET /api/chat/messages`** & **`POST /api/chat/messages`**
  * **Fungsi**: Mengirim dan memuat pesan dalam satu sesi percakapan.
* **`POST /api/romanize`**
  * **Fungsi**: Mengubah teks karakter asing (Mandarin Pinyin, Hangul Korea, Jepang Romaji) menjadi ejaan latin untuk mempermudah pembelajaran bahasa.
  * **Input Body**: `{ text, type }`
* **`GET /api/search`**
  * **Fungsi**: Melakukan pencarian referensi web, video YouTube, dan Wikipedia secara terpadu tanpa tracker iklan.
  * **Query Params**: `?q=query_pencarian`

---

### 🎵 8. Integrasi Spotify (`/api/spotify/*`)
* **`GET /api/spotify/login`**
  * **Fungsi**: Memulai alur autentikasi OAuth Spotify dengan mengarahkan pengguna ke halaman login Spotify resmi.
* **`GET /api/spotify/callback`**
  * **Fungsi**: Menerima kode otorisasi Spotify, menukarnya dengan token akses, dan menyimpannya secara aman di cookie / respons.
* **`GET /api/spotify/now-playing`**
  * **Fungsi**: Memeriksa status dan metadata lagu Spotify yang sedang diputar di akun pengguna secara real-time.
* **`POST /api/spotify/refresh`**
  * **Fungsi**: Memperbarui token akses Spotify yang telah kedaluwarsa.

---

### ⚙️ 9. Sistem Pekerjaan Berkala (`/api/cron/*`)
* **`GET /api/cron/keep-alive`**
  * **Fungsi**: Endpoint penjadwal berkala (*cron job*) untuk menjaga koneksi database PostgreSQL dan serverless cold-starts tetap responsif.
