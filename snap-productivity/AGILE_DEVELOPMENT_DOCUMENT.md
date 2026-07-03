# DOKUMEN PENGEMBANGAN PRODUK BERBASIS AGILE METHODOLOGY
## SMART NAVIGATION AND PRODUCTIVITY (SNAP) 🚀

---

### **IDENTITAS TIM & PRODUK**
* **Nama Produk**: SNAP (Smart Navigation And Productivity)
* **Nama Tim**: The Executive Board
* **Anggota Tim**:
  1. **Alvred Andrew Anggrawhi** (NIM: 241110524) – *Product Owner, Inspiration & Editor*
  2. **Fredy Johnaphan** (NIM: 241110459) – *Scrum Master, Bug Management*
  3. **Nelvin Claudius** (NIM: 241110058) – *Lead Developer, Main System Architecture*
  4. **Felicia Tania** (NIM: 241110135) – *UI/UX Designer, Styling Specialist*
* **Tipe Pengembangan**: Pengembangan Lanjutan (*Evolutionary/Iterative Development*)

---

## **DAFTAR ISI**
1. [BAB I: Pembentukan & Penetapan Produk](#bab-i-pembentukan--penetapan-produk)
2. [BAB II: Analisis Konteks & Evolusi SDLC](#bab-ii-analisis-konteks--evolusi-sdlc)
3. [BAB III: Perancangan Agile Framework](#bab-iii-perancangan-agile-framework)
4. [BAB IV: Perencanaan Iteratif & Git Workflow](#bab-iv-perencanaan-iteratif--git-workflow)
5. [BAB V: Praktik Engineering & DevSecOps (Secure Coding)](#bab-v-praktik-engineering--devsecops-secure-coding)
6. [BAB VI: Continuous Improvement & Lean Software Development](#bab-vi-continuous-improvement--lean-software-development)
7. [Lampiran: Visualisasi Workflow & Diagram](#lampiran-visualisasi-workflow--diagram)

---

## **BAB I: Pembentukan & Penetapan Produk**

### **1.1 Deskripsi Produk Digital**
**SNAP (Smart Navigation And Productivity)** adalah sebuah platform berbasis web responsif yang dirancang khusus untuk mahasiswa guna menyelesaikan masalah *information overload* akademik serta krisis finansial bulanan. SNAP mengintegrasikan manajemen pembelajaran cerdas (akademik) dan pencatatan keuangan pintar (finansial) ke dalam satu dashboard tunggal yang saling bertukar data secara real-time.

### **1.2 Latar Belakang & Tujuan**
Mahasiswa sering kali menggunakan aplikasi terpisah untuk belajar (Trello, Notion) dan keuangan (Catatan manual/Excel). Hal ini mengakibatkan hilangnya efisiensi. SNAP hadir untuk menyatukan kedua aspek ini. Contohnya, menyelesaikan kuis materi kuliah di modul akademik akan memberikan **SNAP Coins** yang dapat ditukarkan dengan diskon fiktif di modul keuangan, menciptakan sistem penghargaan terintegrasi (*gamification*).

---

## **BAB II: Analisis Konteks & Evolusi SDLC**

### **2.1 Mengapa Tradisional (Waterfall) Tidak Cocok?**
Model tradisional seperti Waterfall mengharuskan setiap tahapan (analisis, desain, kode, uji) selesai secara linier. Pendekatan ini tidak efektif untuk SNAP karena:
* **Perubahan Kebutuhan API Cepat**: Integrasi dengan API eksternal (seperti API Spotify dan Vercel AI SDK) sering mengalami perubahan dokumentasi secara berkala.
* **Risiko Bug Tinggi**: Fitur OCR pada pemindaian struk belanja dan konversi audio rekaman dosen membutuhkan umpan balik pengguna secara cepat. Jika menggunakan Waterfall, bug baru terdeteksi di akhir proyek, meningkatkan biaya perbaikan.

### **2.2 Pemilihan Model Agile (Scrumban)**
SNAP dikembangkan menggunakan kombinasi **Scrum** dan **Kanban (Scrumban)**:
* **Scrum** memberikan ritme melalui batasan waktu tetap (*Sprints*) selama 1 minggu untuk merilis peningkatan berkala.
* **Kanban** membatasi pekerjaan dalam proses (*Work In Progress* / WIP limit) pada papan visual untuk mempercepat penyelesaian bug Spotify dan ketidaksesuaian database secara instan.

| Dimensi Perbandingan | Pendekatan Tradisional (Waterfall) | Pendekatan Agile (Scrumban - SNAP) |
|---|---|---|
| **Fokus Utama** | Mengikuti rencana awal yang kaku | Responsif terhadap perubahan dan umpan balik pengguna |
| **Keterlibatan Tim** | Terisolasi per divisi fase | Kolaborasi harian multi-fungsi (*Cross-functional*) |
| **Model Rilis** | Rilis tunggal di akhir siklus proyek | Rilis fitur incremental setiap akhir Sprint (1 minggu) |
| **Manajemen Risiko** | Risiko menumpuk di fase testing akhir | Risiko diatasi langsung pada sesi retrospektif mingguan |

---

## **BAB III: Perancangan Agile Framework**

### **3.1 Agile Manifesto & 12 Prinsip dalam Proyek SNAP**
Pengembangan SNAP memprioritaskan empat nilai utama Agile Manifesto:
1. **Individu dan Interaksi > Proses dan Alat**: Tim berinteraksi langsung via discord harian untuk menyelesaikan hambatan teknis database.
2. **Perangkat Lunak yang Berfungsi > Dokumentasi Komprehensif**: Mengutamakan perbaikan fungsional pemutar musik Spotify latar belakang agar segera dapat diuji oleh pengguna.
3. **Kolaborasi dengan Pelanggan > Negosiasi Kontrak**: Menguji langsung platform SNAP ke perwakilan mahasiswa untuk mendapatkan masukan UI/UX.
4. **Merespons Perubahan > Mengikuti Rencana**: Ketika menyadari token Spotify bocor ke sesama pengguna, tim langsung mengubah arsitektur penyimpanan token dari variabel global menjadi dinamis per user di database PostgreSQL.

### **3.2 Peran Tim (Roles)**
* **Product Owner (Alvred Andrew Anggrawhi)**: Mengelola Product Backlog, menetapkan prioritas fitur AI mana yang harus dikembangkan terlebih dahulu berdasarkan nilai kegunaan mahasiswa.
* **Scrum Master (Fredy Johnaphan)**: Memastikan kelancaran proses kerja tim, menghilangkan hambatan teknis (seperti koordinasi deployment Vercel), dan memfasilitasi rapat Agile.
* **Developers (Nelvin Claudius & Felicia Tania)**: Bertanggung jawab dalam merancang basis kode (Next.js & Prisma), menyusun antarmuka responsif, dan mengintegrasikan model AI.

### **3.3 Product Vision & Product Backlog**
**Product Vision**: *"Bagi mahasiswa yang kesulitan menyeimbangkan tuntutan akademik dan batas keuangan harian, SNAP adalah platform asisten personal cerdas yang mengintegrasikan pembelajaran berbasis AI dan manajemen keuangan secara real-time."*

#### **Product Backlog Item (PBI) SNAP:**

| ID PBI | Jenis | Deskripsi User Story | Estimasi (Story Points) | Prioritas |
|---|---|---|---|---|
| **PBI-01** | Epic | Sebagai mahasiswa, saya ingin mencatat transaksi keuangan dengan bahasa sehari-hari agar lebih praktis. | 8 | High |
| **PBI-02** | Feature | Sebagai mahasiswa, saya ingin mengunggah PDF materi kuliah untuk dibuatkan kuis latihan otomatis. | 5 | High |
| **PBI-03** | Feature | Sebagai user, saya ingin memutar playlist Spotify pribadi di latar belakang saat belajar tanpa mati ketika popout ditutup. | 5 | Medium |
| **PBI-04** | Security | Sebagai user, saya ingin token Spotify saya disimpan secara unik di database agar tidak terbagi dengan user lain. | 8 | Critical |
| **PBI-05** | Tech Debt| Sebagai pengembang, saya ingin mengotomatiskan update SNAP Coins secara periodik di Topbar setiap 10 detik. | 3 | Medium |

### **3.4 Definition of Done (DoD) SNAP**
Suatu fitur dinyatakan selesai (Done) jika memenuhi kriteria kualitas berikut:
1. Kode sumber telah ditinjau (*peer review*) oleh minimal 1 developer lain di Git Pull Request.
2. Tidak ada kesalahan kompilasi saat build produksi dijalankan (`npm run build` sukses).
3. Database migrasi telah diterapkan ke server produksi Supabase tanpa merusak data yang ada.
4. Kode aman dari kerentanan utama OWASP (tidak ada kebocoran token di URL browser).
5. Fitur telah diuji dan berfungsi dengan baik pada versi desktop maupun mobile (responsif).

---

## **BAB IV: Perencanaan Iteratif & Git Workflow**

### **4.1 Simulasi Sprint (Sprint 1: Core Integrator & Security)**
* **Sprint Goal**: Mengamankan autentikasi multi-user dan memperbaiki bug pemutar Spotify latar belakang agar stabil untuk pengujian awal.
* **Durasi**: 1 Minggu (7 Hari).

#### **Alur Kerja Papan Scrumban SNAP:**
```
[ Backlog ] ──> [ To Do (WIP: 4) ] ──> [ In Progress (WIP: 2) ] ──> [ Testing (WIP: 2) ] ──> [ Done ]
```

* **Simulasi Harian**:
  * *Hari 1*: Sprint Planning. Menetapkan PBI-03 (Spotify Background Play) dan PBI-04 (Secure Token DB Storage) masuk ke kolom To Do.
  * *Hari 3*: Nelvin memindahkan PBI-04 ke *In Progress*. Melakukan alter tabel database PostgreSQL Supabase untuk menambahkan kolom token per user.
  * *Hari 5*: Fredy melakukan pengujian keamanan (Testing) pada API callback Spotify untuk memastikan token tidak bocor di URL.
  * *Hari 7*: Sprint Review & Retrospective. Fitur dinyatakan "Done" sesuai DoD.

### **4.2 Git Branching & Workflow Strategy**
Tim menggunakan strategi branching yang terstruktur untuk mencegah konflik kode:

```mermaid
gitGraph
    commit id: "Initial Commit"
    branch develop
    checkout develop
    commit id: "Setup Project"
    branch feature/spotify-bg-play
    checkout feature/spotify-bg-play
    commit id: "Fix iframe unmount logic"
    checkout develop
    merge feature/spotify-bg-play
    branch feature/secure-token-db
    checkout feature/secure-token-db
    commit id: "Add DB columns & callback logic"
    checkout develop
    merge feature/secure-token-db
    checkout main
    merge develop tag: "v1.1.0-release"
```

1. **`main` Branch**: Berisi kode produksi yang stabil dan siap dideploy di `snap.vownverse.com`.
2. **`develop` Branch**: Tempat penggabungan fitur-fitur baru sebelum dilepas ke produksi.
3. **`feature/*` Branches**: Setiap fitur dibuat di cabang terpisah (misalnya `feature/spotify-bg-play` dan `feature/secure-token-db`). Setelah selesai, dibuat **Pull Request (PR)** menuju cabang `develop` untuk melalui peninjauan kode.

---

## **BAB V: Praktik Engineering & DevSecOps (Secure Coding)**

### **5.1 Test-Driven Development (TDD) Konseptual**
Untuk memastikan akurasi perhitungan **SNAP Coins**, tim menerapkan siklus TDD berikut:
1. **Red Stage**: Membuat unit test untuk fungsi `calculateRewards(actionType)` yang mengekspektasikan pengembalian nilai koin tertentu sebelum fungsi tersebut ditulis (tes akan gagal/merah).
2. **Green Stage**: Menulis implementasi fungsi seminimal mungkin agar tes berhasil lolos (tes akan berhasil/hijau).
3. **Refactor Stage**: Merapikan struktur penulisan kode fungsi tanpa merubah perilakunya agar tetap efisien dan mudah dibaca.

### **5.2 Extreme Programming (XP) Practices**
* **Refactoring**: Kode dibersihkan secara berkala, misalnya mengubah pemanggilan data berulang di Topbar menjadi satu fungsi terpusat `fetchInitialData()`.
* **Pair Programming**: Lead Developer (Nelvin) dan Bug Specialist (Fredy) melakukan kolaborasi pemrograman bersama untuk memecahkan bug token Spotify di database.
* **Continuous Integration**: Mencegah integrasi kode yang merusak sistem dengan mewajibkan perintah pengecekan build Next.js berjalan sukses secara lokal sebelum melakukan push.

### **5.3 Pertimbangan OWASP Top 10 & Implementasi Secure Coding**
Keamanan merupakan bagian integral dari siklus DevSecOps pada SNAP:
* **Pencegahan IDOR (Insecure Direct Object Reference)**: Menolak keras parameter query user di URL. Identitas diverifikasi mutlak dari JWT Token di cookie HTTP-Only.
* **Password Hashing (Bcrypt)**: Kata sandi dienkripsi menggunakan algoritma `bcryptjs` dengan *salt rounds* sebanyak 12 putaran sebelum disimpan di database Supabase.
* **SQL Injection Protection**: Prisma ORM secara otomatis menggunakan kueri terparameterisasi untuk mencegah injeksi perintah berbahaya melalui formulir input.
* **Secure Token Handling**: Mengubah rute callback Spotify agar langsung menyimpan token ke database pribadi user, bukan mengirimkannya lewat URL pencarian browser yang rentan dicatat histori browser.

---

## **BAB VI: Continuous Improvement & Lean Software Development**

### **6.1 Desain Mekanisme Retrospective**
Setiap akhir Sprint (minggu sekali), tim berkumpul untuk melakukan evaluasi menggunakan metode **Start, Stop, Continue**:
* **Start (Mulai)**: Mulai menggunakan pemeriksaan build otomatis sebelum push agar tidak merusak server produksi.
* **Stop (Hentikan)**: Berhenti melakukan commit langsung ke branch utama (`main`) tanpa melalui peninjauan Pull Request.
* **Continue (Lanjutkan)**: Lanjutkan koordinasi instan via discord dan mempertahankan siklus rilis kecil bertahap.

### **6.2 Penerapan Kaizen (PDCA) pada SNAP**
Siklus **Kaizen / PDCA** diterapkan untuk menangani pembaharuan SNAP Coins di Topbar:
* **Plan (Rencana)**: Mengidentifikasi masalah bahwa koin tidak ter-update di Topbar sebelum pengguna membuka menu Focus Timer. Merencanakan sistem sinkronisasi periodik.
* **Do (Lakukan)**: Menambahkan implementasi interval polling 10 detik di berkas `Topbar.jsx` untuk memanggil `fetchInitialData()`.
* **Check (Periksa)**: Memantau performa di browser lokal dan konsol jaringan untuk memastikan koin ter-update seketika tanpa kebocoran memori.
* **Act (Tindaklanjuti)**: Membakukan kode sinkronisasi interval tersebut dan menerapkannya secara global di repositori produksi.

### **6.3 Identifikasi Waste (Pendekatan Lean)**
Mengurangi pemborosan (*waste*) sesuai prinsip Lean Software Development:
1. **Defects (Kerusakan)**: Mengurangi bug fatal token sharing dengan pengujian silang antar akun user segera setelah fitur callback dibuat.
2. **Waiting (Menunggu)**: Mengatasi lambatnya *cold start* serverless database Supabase dengan menambahkan cron job keep-alive berkala (`/api/cron/keep-alive`).
3. **Extra Features (Fitur Berlebih)**: Fokus pada 20 modul inti pembelajaran dan keuangan mahasiswa yang berdampak langsung, menunda fitur kompleks yang belum diperlukan.

---

## **LAMPIRAN: Visualisasi Workflow & Diagram**

### **A. Flow Autentikasi & Penyimpanan Token Spotify Aman**
```
[ User SNAP ] ──(OAuth Login)──> [ Spotify Accounts Page ]
                                           │
                                    (Auth Code Redirect)
                                           │
                                           ▼
[ User DB Supabase ] <──(Save Token)── [ Route Callback ]
```

### **B. Kriteria Kualitas DoD sebelum Deployment**
```
[ Source Code ] ──> [ Peer Review ] ──> [ npm run build ] ──> [ DB Push Check ] ──> [ Production Release ]
```

Dokumen ini disusun untuk memenuhi kriteria pengembangan produk perangkat lunak berbasis Agile yang solid, terstruktur, akademis, dan DevSecOps-ready. 🚀
