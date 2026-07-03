CREATE DATABASE  IF NOT EXISTS `snap_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `snap_db`;
-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: snap_db
-- ------------------------------------------------------
-- Server version	8.0.42

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `chatconversation`
--

DROP TABLE IF EXISTS `chatconversation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chatconversation` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` int NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ChatConversation_userId_fkey` (`userId`),
  CONSTRAINT `ChatConversation_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chatconversation`
--

LOCK TABLES `chatconversation` WRITE;
/*!40000 ALTER TABLE `chatconversation` DISABLE KEYS */;
INSERT INTO `chatconversation` VALUES (1,'Simulasi tanya jawab tentang Pancasila',1,'2026-05-08 20:10:01.000','2026-05-08 20:10:07.000'),(2,'Bantu persiapkan presentasi Machine Learning',1,'2026-05-08 20:10:19.000','2026-05-08 20:10:38.000'),(3,'onkologi',1,'2026-05-08 20:13:07.000','2026-05-08 20:13:16.000');
/*!40000 ALTER TABLE `chatconversation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chatmessage`
--

DROP TABLE IF EXISTS `chatmessage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `chatmessage` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `conversationId` int NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `ChatMessage_conversationId_fkey` (`conversationId`),
  CONSTRAINT `ChatMessage_conversationId_fkey` FOREIGN KEY (`conversationId`) REFERENCES `chatconversation` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chatmessage`
--

LOCK TABLES `chatmessage` WRITE;
/*!40000 ALTER TABLE `chatmessage` DISABLE KEYS */;
INSERT INTO `chatmessage` VALUES (1,'user','Simulasi tanya jawab tentang Pancasila',1,'2026-05-08 20:10:01.000'),(2,'assistant','Halo! Wah, topik Pancasila ini penting dan menarik banget buat kita diskusiin. Siap nih jadi teman ngobrol kamu yang asyik tapi tetap bikin paham. ?\n\nYuk, silakan lempar pertanyaan pertama kamu tentang Pancasila! Apa aja yang bikin kamu penasaran atau butuh penjelasan lebih lanjut? Tenang, aku bakal bantu jelasin dengan santai, terstruktur, dan pastinya pakai contoh-contoh yang gampang dicerna.\n\nGimana, siap mulai? Pertanyaan pertama dari kamu, silakan! ?',1,'2026-05-08 20:10:07.000'),(3,'user','Bantu persiapkan presentasi Machine Learning',2,'2026-05-08 20:10:19.000'),(4,'assistant','Halo! Wah, topik Machine Learning ini seru banget buat dipresentasikan! Sebagai AI Study Buddy-mu, aku siap bantu kamu merancang presentasi yang keren dan gampang dicerna.\n\nSebelum kita mulai nge-draft isinya, ada beberapa hal penting yang perlu kita tentukan bareng-bareng nih:\n\n1.  **Untuk siapa presentasi ini?** (Audiensnya siapa? Teman sekelas yang juga belajar ML, dosen, orang awam di luar tech, atau bos di kantor?)\n2.  **Berapa lama durasinya?** (10 menit, 30 menit, atau 1 jam?)\n3.  **Apa tujuan utama presentasimu?** (Sekadar pengenalan, menjelaskan proyek ML yang kamu buat, mendalami konsep tertentu, atau meyakinkan orang tentang pentingnya ML?)\n\nKenapa ini penting? Karena beda audiens, beda durasi, beda tujuan, beda juga cara kita menyampaikan dan seberapa dalam kita membahasnya.\n\nTapi, secara umum, ini kerangka presentasi Machine Learning yang bisa kamu pakai sebagai panduan awal, lengkap dengan ide-ide dan analoginya:\n\n---\n\n### **Kerangka Presentasi Machine Learning yang Komprehensif**\n\n**1. Pembukaan: \"Memperkenalkan Otak Digital yang Belajar\"**\n\n*   **Slide 1: Judul & Namamu**\n    *   Judul menarik: \"Machine Learning: Mesin yang Makin Pintar dari Pengalaman\" atau \"Mengajarkan Komputer Berpikir Sendiri\"\n*   **Slide 2: Apa Itu Machine Learning?**\n    *   **Penjelasan:** Machine Learning adalah cabang dari Artificial Intelligence (AI) yang memungkinkan komputer \"belajar\" dari data tanpa diprogram secara eksplisit untuk setiap tugas. Mereka menemukan pola, membuat prediksi, atau mengambil keputusan berdasarkan data yang telah mereka lihat.\n    *   **Analogi:** Bayangkan kamu lagi ngajarin anak kecil membedakan kucing dan anjing. Awalnya, dia nggak tahu. Tapi, setelah kamu tunjukkan puluhan gambar kucing dan anjing sambil bilang \"Ini kucing\" atau \"Ini anjing\", lama-lama dia bisa sendiri mengenali mana kucing dan mana anjing yang baru dia lihat, bahkan tanpa kamu kasih tahu lagi. Nah, Machine Learning itu kayak proses ngajarin si anak kecil ini ke komputer.\n\n**2. Konsep Dasar: \"Bagaimana Mesin Itu Belajar?\"**\n\n*   **Slide 3: Komponen Kunci ML**\n    *   **Data:** Bahan bakar utama! (Contoh: gambar, teks, angka, suara)\n    *   **Algoritma:** Resep atau metode yang digunakan komputer untuk belajar dari data.\n    *   **Model:** Hasil dari proses pembelajaran algoritma pada data. Ini adalah \"otak\" yang sudah terlatih dan siap digunakan untuk memprediksi atau mengambil keputusan.\n    *   **Analogi:** Kalau kamu mau masak nasi goreng, **data**-nya itu bahan-bahannya (nasi, bumbu, telur, dll). **Algoritma**-nya itu resepnya (masukkan ini dulu, lalu itu, aduk sekian lama). Setelah kamu selesai masak, **model**-nya itu nasi gorengnya yang sudah jadi dan siap dimakan.\n\n**3. Jenis-jenis Machine Learning: \"Ada Berapa Macam Cara Belajar?\"**\n\n*   **Slide 4: Supervised Learning (Belajar dengan Guru)**\n    *   **Penjelasan:** Komputer belajar dari data yang sudah memiliki \"jawaban\" atau \"label\" yang benar. Tujuannya adalah memprediksi output yang benar untuk data baru.\n    *   **Analogi:** Kamu lagi belajar matematika dan gurumu (supervisor) selalu ngasih tahu kunci jawabannya setiap habis kamu ngerjain soal. Jadi, kamu tahu mana yang benar dan mana yang salah, dan lama-lama kamu jadi pintar ngerjain soal itu.\n    *   **Contoh:**\n        *   **Klasifikasi:** Mengelompokkan data ke dalam kategori. (Contoh: mendeteksi email spam/bukan spam, mengenali jenis hewan di foto).\n        *   **Regresi:** Memprediksi nilai numerik yang berkelanjutan. (Contoh: memprediksi harga rumah, memprediksi suhu besok).\n*   **Slide 5: Unsupervised Learning (Belajar Mandiri)**\n    *   **Penjelasan:** Komputer belajar dari data yang tidak memiliki label atau jawaban benar. Tujuannya adalah menemukan pola tersembunyi, struktur, atau kesamaan dalam data.\n    *   **Analogi:** Nah, kalau ini kayak kamu dikasih sekumpulan mainan LEGO acak tanpa instruksi. Nggak ada yang bilang \"ini kelompok merah, ini kelompok biru\". Kamu harus sendiri yang ngelompokkin berdasarkan bentuk, warna, atau ukuran biar rapi dan kamu bisa lihat pola-polanya.\n    *   **Contoh:**\n        *   **Clustering:** Mengelompokkan data serupa. (Contoh: mengelompokkan pelanggan berdasarkan perilaku belanja, segmentasi pasar).\n        *   **Dimensionality Reduction:** Menyederhanakan data kompleks menjadi lebih kecil tapi tetap menyimpan informasi penting.\n*   **Slide 6: Reinforcement Learning (Belajar dari Pengalaman & Hadiah)**\n    *   **Penjelasan:** Komputer (agent) belajar dengan berinteraksi dengan lingkungannya, menerima \"hadiah\" (reward) untuk tindakan yang baik dan \"hukuman\" (penalty) untuk tindakan yang buruk. Tujuannya adalah memaksimalkan reward seiring waktu.\n    *   **Analogi:** Ini mirip banget sama cara kita ngelatih anjing. Kalau dia melakukan trik yang benar (misal: duduk), kita kasih hadiah (reward) berupa makanan atau pujian. Kalau dia salah (misal: malah lari), kita nggak kasih apa-apa atau kasih teguran (penalty). Dia belajar dari pengalaman itu untuk melakukan tindakan yang menghasilkan reward.\n    *   **Contoh:** Bermain game (AI yang bisa mengalahkan juara dunia catur atau Go), robot navigasi, mobil otonom.\n\n**4. Proses Kerja Machine Learning (Workflow): \"Langkah-langkah Membangun Otak Pintar\"**\n\n*   **Slide 7: Tahapan Umum**\n    1.  **Pengumpulan Data:** Mengumpulkan data yang relevan.\n    2.  **Pra-pemrosesan Data (Data Preprocessing):** Membersihkan, mengubah, dan menyiapkan data agar siap diproses (data kotor = model jelek!).\n    3.  **Pemilihan Algoritma:** Memilih algoritma yang cocok untuk masalah yang ingin dipecahkan.\n    4.  **Pelatihan Model (Model Training):** Algoritma \"belajar\" dari data yang sudah disiapkan.\n    5.  **Evaluasi Model:** Menguji seberapa baik model yang sudah dilatih bekerja.\n    6.  **Penyebaran & Prediksi (Deployment & Prediction):** Menggunakan model untuk memprediksi data baru.\n\n**5. Aplikasi Nyata: \"ML di Kehidupan Sehari-hari\"**\n\n*   **Slide 8: Di Sekitar Kita**\n    *   **Rekomendasi:** \"Orang yang membeli ini juga membeli...\" (Netflix, Spotify, Tokopedia, Shopee)\n    *   **Deteksi Penipuan (Fraud Detection):** Bank mendeteksi transaksi mencurigakan.\n    *   **Pengenalan Wajah & Suara:** Face ID di HP, asisten suara (Siri, Google Assistant, Alexa).\n    *   **Mobil Otonom:** Tesla, Waymo.\n    *   **Medis:** Mendiagnosis penyakit dari citra medis.\n\n**6. Tantangan & Etika (Opsional tapi bagus untuk diskusi)**\n\n*   **Slide 9: Sisi Lain ML**\n    *   **Bias Data:** Jika data latih punya bias, modelnya juga akan bias.\n    *   **Privasi Data:** Bagaimana data pribadi digunakan dan dilindungi?\n    *   **Keamanan:** Apakah model bisa diserang atau dimanipulasi?\n    *   **Transparansi (Explainable AI):** Kenapa model membuat keputusan itu?\n\n**7. Penutup & Tanya Jawab**\n\n*   **Slide 10: Kesimpulan & Masa Depan**\n    *   Rekap singkat poin penting.\n    *   ML akan terus berkembang dan mengubah banyak aspek kehidupan kita.\n*   **Slide 11: Terima Kasih & Q&A**\n    *   Ajak audiens untuk bertanya.\n\n---\n\n### **Tips Tambahan untuk Presentasi yang Menarik:**\n\n*   **Visual Dominan:** Hindari slide penuh teks! Gunakan banyak gambar, diagram, infografis, dan video singkat. \"Show, don\'t just tell.\"\n*   **Storytelling:** Mulai dengan cerita atau masalah yang relevan, lalu tunjukkan bagaimana ML bisa jadi solusinya.\n*   **Interaktif:** Ajak audiens bertanya, berikan pertanyaan singkat, atau adakan polling sederhana.\n*   **Jargon Minimal:** Jelaskan istilah teknis dengan bahasa yang mudah dimengerti, seperti yang kita lakukan dengan analogi tadi.\n*   **Latihan, Latihan, Latihan!** Makin sering kamu latihan, makin percaya diri dan lancar presentasimu.\n\nGimana? Dari kerangka di atas, ada bagian mana nih yang mau kita kupas lebih dalam dulu? Atau ada konsep lain yang mau kamu masukkan? Jangan sungkan bertanya ya!\n\nSUGGESTION: Apa perbedaan utama antara klasifikasi dan regresi? | Bagaimana cara memilih algoritma ML yang tepat? | Bisakah kamu berikan contoh studi kasus ML yang menarik?',2,'2026-05-08 20:10:38.000'),(5,'user','onkologi',3,'2026-05-08 20:13:07.000'),(6,'assistant','Wah, topik yang penting banget nih! Onkologi. Kedengarannya memang agak serius, tapi intinya adalah cabang ilmu kedokteran yang sangat fokus pada **kanker**.\n\nYuk, kita bedah pelan-pelan biar kamu makin paham!\n\n### Onkologi: Sang Ahli Kanker\n\nSecara sederhana, **Onkologi** adalah ilmu yang mempelajari tentang **kanker**, mulai dari bagaimana kanker itu muncul, didiagnosis, diobati, sampai pencegahannya. Para dokter yang spesialis di bidang ini disebut **Onkolog**.\n\n**Analogi Santai:**\nBayangkan tubuh kita ini seperti sebuah kota besar yang teratur, dengan sel-sel tubuh sebagai warganya yang bekerja sesuai tugas masing-masing. Mereka punya aturan tumbuh dan mati yang jelas. Nah, **kanker** itu ibarat ada sekelompok warga (sel) yang \"nakal\", mereka nggak mau ikut aturan, tumbuh sembarangan tanpa henti, dan bahkan bisa menyerang serta merusak area lain di kota. Tugas **Onkologi** itu seperti tim ahli \"penegak hukum\" atau \"insinyur kota\" yang berusaha memahami kenapa warga nakal ini muncul, mencari tahu di mana saja mereka bersembunyi atau menyebar, lalu mencari cara terbaik untuk mengatasi mereka agar kota (tubuh) kita bisa berfungsi normal lagi.\n\n### Apa Saja yang Dicakup Onkologi?\n\nBidang Onkologi itu luas banget, lho! Ini beberapa poin utamanya:\n\n1.  **Pencegahan Kanker:**\n    *   Mempelajari faktor risiko (misalnya merokok, paparan radiasi, genetika).\n    *   Edukasi masyarakat tentang gaya hidup sehat dan skrining dini.\n\n2.  **Diagnosis Kanker:**\n    *   Mengidentifikasi jenis kanker dan stadiumnya.\n    *   Metode yang dipakai beragam, seperti:\n        *   **Biopsi:** Mengambil sampel jaringan untuk diperiksa di mikroskop. Ini gold standard!\n        *   **Pencitraan (Imaging):** MRI, CT-Scan, USG, PET Scan untuk melihat lokasi dan penyebaran tumor.\n        *   **Tes Darah:** Mencari penanda tumor (tumor marker) tertentu.\n\n3.  **Pengobatan Kanker:**\n    *   Ini adalah bagian yang paling kompleks dan seringkali multidisiplin (melibatkan banyak dokter spesialis lain). Beberapa metode utamanya:\n        *   **Operasi (Surgery):** Mengangkat tumor secara fisik.\n        *   **Kemoterapi:** Penggunaan obat-obatan kuat untuk membunuh sel kanker.\n        *   **Radioterapi (Terapi Radiasi):** Menggunakan sinar berenergi tinggi untuk merusak sel kanker.\n        *   **Terapi Target (Targeted Therapy):** Obat yang dirancang khusus untuk menyerang bagian spesifik pada sel kanker, minim efek samping pada sel sehat.\n        *   **Imunoterapi:** Merangsang sistem kekebalan tubuh pasien sendiri untuk melawan sel kanker.\n        *   **Terapi Hormon:** Digunakan untuk kanker yang pertumbuhannya dipengaruhi hormon (misal: kanker payudara atau prostat).\n\n4.  **Penanganan Efek Samping & Paliatif:**\n    *   Membantu pasien mengatasi efek samping dari pengobatan.\n    *   Merawat pasien untuk meningkatkan kualitas hidup, terutama pada stadium lanjut (perawatan paliatif).\n\n5.  **Penelitian (Research):**\n    *   Terus-menerus mencari cara baru untuk mendiagnosis, mengobati, dan mencegah kanker. Inilah kenapa penanganan kanker selalu berkembang pesat!\n\nJadi, Onkologi itu intinya adalah perjuangan melawan kanker dari berbagai sisi, tujuannya agar pasien bisa sembuh atau setidaknya memiliki kualitas hidup yang lebih baik.\n\nSUGGESTION: Apa perbedaan kemoterapi dan radioterapi? | Bagaimana cara kerja imunoterapi? | Kapan seseorang harus khawatir tentang risiko kanker?',3,'2026-05-08 20:13:16.000');
/*!40000 ALTER TABLE `chatmessage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dailyschedule`
--

DROP TABLE IF EXISTS `dailyschedule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dailyschedule` (
  `id` int NOT NULL AUTO_INCREMENT,
  `date` datetime(3) NOT NULL,
  `prompt` text COLLATE utf8mb4_unicode_ci,
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `DailySchedule_userId_fkey` (`userId`),
  CONSTRAINT `DailySchedule_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dailyschedule`
--

LOCK TABLES `dailyschedule` WRITE;
/*!40000 ALTER TABLE `dailyschedule` DISABLE KEYS */;
/*!40000 ALTER TABLE `dailyschedule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dailytask`
--

DROP TABLE IF EXISTS `dailytask`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dailytask` (
  `id` int NOT NULL AUTO_INCREMENT,
  `day` int NOT NULL,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `done` tinyint(1) NOT NULL DEFAULT '0',
  `roadmapId` int NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `DailyTask_roadmapId_fkey` (`roadmapId`),
  CONSTRAINT `DailyTask_roadmapId_fkey` FOREIGN KEY (`roadmapId`) REFERENCES `studyroadmap` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dailytask`
--

LOCK TABLES `dailytask` WRITE;
/*!40000 ALTER TABLE `dailytask` DISABLE KEYS */;
INSERT INTO `dailytask` VALUES (1,1,'[Basics] Understanding Reflexion Body fundamentals',1,1,NULL),(2,2,'[Basics] History and core ecosystem of Reflexion Body',1,1,NULL),(3,3,'[Basics] Environment setup and \"Hello World\"',1,1,NULL),(4,5,'[Basics] Common syntax and basic structures',1,1,NULL),(5,7,'[Intermediate] Deep dive into Reflexion Body workflows',1,1,NULL),(6,9,'[Intermediate] Managing states and data flow',0,1,NULL),(7,12,'[Intermediate] Troubleshooting and error handling',1,1,NULL),(8,15,'[Intermediate] Integration with external systems',0,1,NULL),(9,18,'[Advanced] Performance optimization for Reflexion Body',0,1,NULL),(10,21,'[Advanced] Security best practices and audits',0,1,NULL),(11,24,'[Advanced] Scalability and architecture patterns',1,1,NULL),(12,27,'[Project] Planning your first major Reflexion Body project',0,1,NULL),(13,29,'[Project] Building the MVP (Minimum Viable Product)',1,1,NULL),(14,30,'[Final] Deploying and Sharing your achievement',1,1,NULL);
/*!40000 ALTER TABLE `dailytask` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expense`
--

DROP TABLE IF EXISTS `expense`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expense` (
  `id` int NOT NULL AUTO_INCREMENT,
  `description` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` double NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `emoji` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Expense_userId_fkey` (`userId`),
  CONSTRAINT `Expense_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expense`
--

LOCK TABLES `expense` WRITE;
/*!40000 ALTER TABLE `expense` DISABLE KEYS */;
INSERT INTO `expense` VALUES (5,'Starbuck',40000,'Food','☕','2026-05-19 00:17:10.000',1),(6,'Netflix Subscription',75000,'Bills','?','2026-05-19 00:17:54.000',1),(7,'Berhenti Langganan: Spotify',0,'Bills','❌','2026-05-19 00:18:00.000',1),(8,'Spotify Subscription',54990,'Bills','?','2026-05-19 00:48:33.000',1),(9,'Badminton',30000,'Fun','?','2026-05-19 19:07:06.000',1);
/*!40000 ALTER TABLE `expense` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flashcard`
--

DROP TABLE IF EXISTS `flashcard`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flashcard` (
  `id` int NOT NULL AUTO_INCREMENT,
  `front` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `back` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mastered` tinyint(1) NOT NULL DEFAULT '0',
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Flashcard_userId_fkey` (`userId`),
  CONSTRAINT `Flashcard_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flashcard`
--

LOCK TABLES `flashcard` WRITE;
/*!40000 ALTER TABLE `flashcard` DISABLE KEYS */;
/*!40000 ALTER TABLE `flashcard` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project`
--

DROP TABLE IF EXISTS `project`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deadline` datetime(3) NOT NULL,
  `progress` int NOT NULL DEFAULT '0',
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Project_userId_fkey` (`userId`),
  CONSTRAINT `Project_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project`
--

LOCK TABLES `project` WRITE;
/*!40000 ALTER TABLE `project` DISABLE KEYS */;
INSERT INTO `project` VALUES (2,'Reflexion Body','2026-05-21 07:00:00.000',0,1);
/*!40000 ALTER TABLE `project` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projectstep`
--

DROP TABLE IF EXISTS `projectstep`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projectstep` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `done` tinyint(1) NOT NULL DEFAULT '0',
  `estimatedHours` double NOT NULL,
  `projectId` int NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `ProjectStep_projectId_fkey` (`projectId`),
  CONSTRAINT `ProjectStep_projectId_fkey` FOREIGN KEY (`projectId`) REFERENCES `project` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projectstep`
--

LOCK TABLES `projectstep` WRITE;
/*!40000 ALTER TABLE `projectstep` DISABLE KEYS */;
INSERT INTO `projectstep` VALUES (1,'Project Kick-off & Scope Definition',0,40,2,'Initiate the project, define high-level goals, objectives, and initial scope for the \'Reflexion Body\'. This includes identifying key stakeholders and establishing communication channels.'),(2,'Market Research & Feasibility Study',0,160,2,'Conduct thorough market research to understand target audience, competitive landscape, and potential demand. Evaluate the technical and economic feasibility of the \'Reflexion Body\' concept.'),(3,'Detailed Requirements Gathering',0,240,2,'Collect and document comprehensive functional and non-functional requirements from stakeholders, including user stories, technical specifications, and performance criteria for the \'Reflexion Body\'.'),(4,'High-Level Architecture Design & Tech Stack Selection',0,120,2,'Design the overall system architecture (hardware and/or software) for the \'Reflexion Body\'. Select the appropriate technology stack, frameworks, and core components.'),(5,'Project Plan & Timeline Development',0,80,2,'Develop a detailed project plan, including WBS (Work Breakdown Structure), resource allocation, risk assessment, and a comprehensive timeline leading up to the 2026-05-21 deadline.'),(6,'Hardware Conceptual Design',0,200,2,'Create initial conceptual designs for any physical components of the \'Reflexion Body\', including form factor, sensor placement, and general aesthetics.'),(7,'Software Conceptual Design',0,200,2,'Outline the software architecture, including backend services, data flow, user interface concepts (if applicable), and firmware logic for the \'Reflexion Body\'.'),(8,'Detailed Hardware Design',0,600,2,'Develop detailed hardware designs, including schematics, PCB layouts, mechanical CAD designs for enclosures, and selection of specific electronic components.'),(9,'Detailed Software Design',0,600,2,'Produce detailed software specifications, including API definitions, database schemas, UI/UX mockups, and algorithm design for core \'Reflexion Body\' functionalities.'),(10,'Component Sourcing Strategy & Vendor Selection',0,160,2,'Identify and qualify suppliers for critical hardware and software components, negotiate terms, and establish a robust sourcing strategy for the \'Reflexion Body\'.'),(11,'Hardware Prototyping & Assembly',0,500,2,'Fabricate initial hardware prototypes, including PCB manufacturing, component assembly, and enclosure construction for the \'Reflexion Body\' units.'),(12,'Firmware Development',0,700,2,'Write and test the embedded software (firmware) that controls the hardware components and manages low-level operations of the \'Reflexion Body\'.'),(13,'Backend & API Development',0,800,2,'Develop the backend infrastructure, server-side logic, database management, and APIs to support the functionalities of the \'Reflexion Body\'.'),(14,'Frontend/Application Development',0,800,2,'Develop the user-facing application (web, mobile, or desktop) that interacts with the \'Reflexion Body\' and provides its core features.'),(15,'Initial Integration & Testing',0,300,2,'Integrate hardware with firmware and software components, conducting initial functional tests to ensure all parts of the \'Reflexion Body\' system work together.'),(16,'Alpha Prototype Build & Internal Testing',0,400,2,'Assemble a complete alpha version of the \'Reflexion Body\' and perform extensive internal testing, identifying and documenting bugs and areas for improvement.'),(17,'User Acceptance Testing (UAT) Planning & Recruitment',0,120,2,'Plan the UAT phase, define test cases, recruit beta testers, and set up the environment for external validation of the \'Reflexion Body\'.'),(18,'Beta Prototype Refinement & Manufacturing Prep',0,300,2,'Incorporate feedback from internal testing, refine the \'Reflexion Body\' design for manufacturability (if applicable), and prepare for beta prototype production.'),(19,'Conduct Beta Testing & Gather Feedback',0,400,2,'Distribute beta prototypes to selected users, monitor their usage, collect feedback, and document issues and suggestions for the \'Reflexion Body\'.'),(20,'Bug Fixing & Design Iteration',0,600,2,'Address critical bugs and implement design iterations based on feedback received during alpha and beta testing phases for the \'Reflexion Body\'.'),(21,'Regulatory Compliance Review',0,200,2,'Review the \'Reflexion Body\' against relevant industry standards and regulatory requirements (e.g., CE, FCC, HIPAA) and prepare necessary documentation for certification.'),(22,'Final Product Design & Documentation',0,300,2,'Finalize all hardware and software designs, create comprehensive engineering drawings, source code documentation, and design specifications for the \'Reflexion Body\'.'),(23,'Production Tooling & Setup',0,400,2,'Establish manufacturing processes, set up production lines or deployment environments, and conduct pilot runs to ensure quality and efficiency for the \'Reflexion Body\'.'),(24,'Supply Chain & Logistics Finalization',0,160,2,'Finalize agreements with suppliers, establish logistics for component delivery and finished product distribution, and optimize the supply chain for the \'Reflexion Body\'.'),(25,'Marketing & Sales Strategy Development',0,300,2,'Develop and finalize the marketing and sales strategy, create promotional materials, and plan launch campaigns for the \'Reflexion Body\'.'),(26,'Training & Support Documentation',0,160,2,'Create user manuals, training materials, and support guides for customers and internal support teams for the \'Reflexion Body\'.'),(27,'Product Launch & Initial Deployment',0,120,2,'Execute the official launch of the \'Reflexion Body\' to the market, including initial product release or deployment and distribution.'),(28,'Post-Launch Monitoring & Support Structure',0,100,2,'Establish systems for monitoring product performance, gathering customer feedback post-launch, and setting up ongoing customer support for the \'Reflexion Body\'.');
/*!40000 ALTER TABLE `projectstep` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `savinggoal`
--

DROP TABLE IF EXISTS `savinggoal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `savinggoal` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetAmount` double NOT NULL,
  `savedAmount` double NOT NULL DEFAULT '0',
  `targetDate` datetime(3) NOT NULL,
  `icon` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `SavingGoal_userId_fkey` (`userId`),
  CONSTRAINT `SavingGoal_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `savinggoal`
--

LOCK TABLES `savinggoal` WRITE;
/*!40000 ALTER TABLE `savinggoal` DISABLE KEYS */;
INSERT INTO `savinggoal` VALUES (2,'Macbook',18000000,0,'2026-10-31 07:00:00.000','?',1);
/*!40000 ALTER TABLE `savinggoal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheduleitem`
--

DROP TABLE IF EXISTS `scheduleitem`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scheduleitem` (
  `id` int NOT NULL AUTO_INCREMENT,
  `time` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `task` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `done` tinyint(1) NOT NULL DEFAULT '0',
  `scheduleId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ScheduleItem_scheduleId_fkey` (`scheduleId`),
  CONSTRAINT `ScheduleItem_scheduleId_fkey` FOREIGN KEY (`scheduleId`) REFERENCES `dailyschedule` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheduleitem`
--

LOCK TABLES `scheduleitem` WRITE;
/*!40000 ALTER TABLE `scheduleitem` DISABLE KEYS */;
/*!40000 ALTER TABLE `scheduleitem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `session`
--

DROP TABLE IF EXISTS `session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `session` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token` varchar(512) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` int NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `Session_token_key` (`token`),
  KEY `Session_userId_fkey` (`userId`),
  CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `session`
--

LOCK TABLES `session` WRITE;
/*!40000 ALTER TABLE `session` DISABLE KEYS */;
/*!40000 ALTER TABLE `session` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `studyroadmap`
--

DROP TABLE IF EXISTS `studyroadmap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `studyroadmap` (
  `id` int NOT NULL AUTO_INCREMENT,
  `topic` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examDate` datetime(3) NOT NULL,
  `totalDays` int NOT NULL DEFAULT '30',
  `completedDays` int NOT NULL DEFAULT '0',
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `StudyRoadmap_userId_fkey` (`userId`),
  CONSTRAINT `StudyRoadmap_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `studyroadmap`
--

LOCK TABLES `studyroadmap` WRITE;
/*!40000 ALTER TABLE `studyroadmap` DISABLE KEYS */;
INSERT INTO `studyroadmap` VALUES (1,'Reflexion Body','2026-05-31 07:00:00.000',30,7,1);
/*!40000 ALTER TABLE `studyroadmap` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subscription`
--

DROP TABLE IF EXISTS `subscription`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subscription` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` double NOT NULL,
  `category` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nextBillDate` datetime(3) NOT NULL,
  `userId` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Subscription_userId_fkey` (`userId`),
  CONSTRAINT `Subscription_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subscription`
--

LOCK TABLES `subscription` WRITE;
/*!40000 ALTER TABLE `subscription` DISABLE KEYS */;
INSERT INTO `subscription` VALUES (7,'Netflix',75000,'Streaming','?','2026-06-17 07:00:00.000',1),(9,'Spotify',54990,'Music','?','2026-06-17 07:00:00.000',1);
/*!40000 ALTER TABLE `subscription` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nim` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `faculty` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` longtext COLLATE utf8mb4_unicode_ci,
  `balance` double NOT NULL DEFAULT '0',
  `monthlyBudget` double NOT NULL DEFAULT '0',
  `isVerified` tinyint(1) NOT NULL DEFAULT '0',
  `verificationCode` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL ON UPDATE CURRENT_TIMESTAMP(3),
  `dailyLimit` double NOT NULL DEFAULT '50000',
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'NC','nelvin.claudius06@gmail.com','$2b$12$b.1ty1gPLPBTxiVc1KLVUuSnOMW2KRAjDoXNqyvbFDyzbOIU2ZcVW',NULL,NULL,'data:image/jpeg;base64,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',100010,2000000,1,NULL,'2026-05-01 01:22:42.000','2026-05-20 22:27:35.000',50000),(2,'Miku','mikunakanox@gmail.com','$2b$12$M8qrIEL7x4xMGianFY2C6uVdmRQutJA7ArPPRlqyl/dbmj3aVZH72',NULL,NULL,NULL,0,2000000,0,'510061','2026-05-08 20:16:07.994','2026-05-08 20:17:11.000',50000),(3,'Test User','test@kampus.ac.id','$2b$12$mf8i67F6aMEPeGGzdUwQQOg.GNaDZit2/DEuzCtP5YuxzjfM.ecj6',NULL,NULL,NULL,0,2000000,0,'714899','2026-05-18 23:54:30.832','2026-05-18 23:54:49.000',50000);
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-14 15:27:15
