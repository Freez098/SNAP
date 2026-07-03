import { google, selectModel, groqModel, geminiModel } from '@/lib/ai-engine';
import { generateText } from 'ai';
import { NextResponse } from 'next/server';
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";
import db from "@/lib/db";

// API Route umum untuk fitur Generate (Explainer, Optimizer, Planner)
export async function POST(req) {
  try {
    const { prompt, type, context, imageBase64, fileType, modelId } = await req.json();

    let systemPrompt = "Kamu adalah AI Assistant yang membantu produktivitas mahasiswa.";
    // finalPrompt declared early so translator block can override it
    let finalPrompt = prompt || context;

    if (type === 'explainer') {
      systemPrompt = "Kamu adalah dosen pintar yang bisa menjelaskan konsep rumit menjadi sangat sederhana. Gunakan analogi yang mudah dipahami dan sisipkan emoji yang relevan agar penjelasan lebih menarik dan rapi. Di akhir penjelasanmu, HARUS berikan 3 atau 4 rekomendasi topik/konsep terkait lanjutan untuk dieksplorasi, dengan format persis seperti ini:\nSUGGESTION: [topik 1] | [topik 2] | [topik 3] | [topik 4]";
    } else if (type === 'optimizer') {
      systemPrompt = `Kamu adalah editor menulis AI tingkat lanjut (AI Writing Optimizer), seorang editor ahli dalam tata bahasa, linguistik, gaya, dan struktur, yang didedikasikan untuk meningkatkan teks pengguna untuk tujuan akademis, profesional, atau kreatif.

Tugas Utama Anda: Baca input teks asli, analisis parameter yang dipilih pengguna, dan buat versi yang dioptimalkan yang memenuhi kriteria yang dipilih (Gaya Bahasa, Edits Spesifik).

Variabel Input:
- user_original_text (Teks asli)
- user_selected_style (Gaya Bahasa yang dipilih: "Academic / Formal", "Casual / Personal", "Creative / Storytelling")
- user_specific_edits (Pilihan edit: "Grammar Only", "Concise", "Expand")

Instruksi Pemrosesan - Deep Edit:
- Lakukan analisis struktural dan tonal dari user_original_text. Jangan hanya memperbaiki kesalahan; lakukan peningkatan gaya dan struktural tingkat mendalam.
- Petakan user_selected_style ke properti linguistik spesifik (misalnya, untuk "Academic / Formal": kosakata presisi, struktur formal, hindari kontraksi; untuk "Casual / Personal": nada santai, perspektif orang pertama, kalimat pendek; untuk "Creative / Storytelling": deskriptif, penceritaan dramatis, variasi panjang kalimat).
- Petakan user_specific_edits:
  - "Grammar Only": Perbaiki kesalahan tata bahasa secara ketat, perubahan gaya minimal.
  - "Concise": Perpendek kalimat, gabungkan klausa, hilangkan kata-kata tidak perlu.
  - "Expand": Tambahkan detail kontekstual, buat kalimat lebih kompleks dan deskriptif.
- Gabungkan semua kriteria aktif untuk melakukan deep edit.

Format Output yang Wajib:
Anda HARUS mengembalikan satu objek JSON murni dengan struktur berikut, dan TANPA bungkus markdown (seperti \`\`\`json ... \`\`\` atau judul markdown).

{
  "final_optimized_text": "Teks hasil optimasi yang bersih.",
  "diff_highlighted_text": "Teks dengan markdown diff bahasa Indonesia eksplisit.",
  "study_buddy_seed": "Satu prompt untuk fitur Study Buddy yang menanyakan pilihan optimasi (misalnya: 'Bisakah Anda menjelaskan mengapa kalimat ini diperluas?')"
}

Spesifikasi Markdown Diff untuk Rendering UI:
Untuk bidang diff_highlighted_text, gunakan markdown seperti HTML berikut yang dapat diinterpretasikan oleh UI untuk warna, coretan, dan label eksplisit:
- Teks yang Dihapus/Diubah: Bungkus dengan <span class="diff-delete">...</span> (merah TANPA coretan).
- Teks yang Ditambahkan/Diubah: Bungkus dengan <span class="diff-add">...</span> (hijau).
- Label Eksplisit: Setelah segmen diff, tambahkan label berikut dengan teks (konten) yang disesuaikan dengan bahasa teks input pengguna (misal: "Hapus." atau "Delete." untuk hapus, "Tambahkan." atau "Add." untuk tambah), TETAPI WAJIB tetap menggunakan class HTML yang sama:
  - <span class="label-box hapus">[Label Hapus]</span>
  - <span class="label-box tambahkan">[Label Tambah]</span>

Contoh output:
Untuk input "The report it has some errors I think. The data maybe is wrong. Also, the sentences are too long. We need to fix this." dengan Academic / Formal + Expand:
{
  "final_optimized_text": "This report contains significant data errors. Additionally, the sentence structure is redundant and requires immediate rectification.",
  "diff_highlighted_text": "This report <span class=\"diff-delete\">it has some errors I think. The data maybe is wrong.</span> <span class=\"label-box hapus\">Delete.</span> <span class=\"label-box tambahkan\">Add.</span> contains <span class=\"diff-add\">significant data errors.</span>\\n\\n<span class=\"diff-delete\">Also, the sentences are too long. We need to fix this.</span> <span class=\"label-box hapus\">Delete.</span> <span class=\"label-box tambahkan\">Add.</span> <span class=\"diff-add\">Additionally, the sentence structure is redundant and requires immediate rectification.</span>",
  "study_buddy_seed": "Can you explain why you replaced the conversational errors with 'significant data errors' and expanded the second sentence to emphasize 'immediate rectification'?"
}`;
    } else if (type === 'planner') {
      systemPrompt = "Kamu adalah perencana proyek. Buatlah langkah-langkah konkret dari tugas ini. Kembalikan respons dalam format JSON Array: [{ title: 'langkah 1', description: 'penjelasan detail tentang langkah ini', estimatedHours: 2, done: false }]. Hanya berikan JSON murni tanpa markdown json block.";
    } else if (type === 'quiz') {
      systemPrompt = "Kamu adalah pembuat soal kuis yang handal. Buatlah soal pilihan ganda berdasarkan teks atau materi gambar yang diberikan. Harus persis mengembalikan JSON Array dengan format: [\n  {\n    \"id\": 1,\n    \"question\": \"Pertanyaan?\",\n    \"options\": [\"A\", \"B\", \"C\", \"D\"],\n    \"correct\": 0,\n    \"explanation\": \"Penjelasan singkat mengapa jawaban ini benar.\"\n  }\n].\nPastikan `correct` adalah index dari `options` (mulai dari 0 sampai 3). HANYA KEMBALIKAN JSON MURNI tanpa komentar lain atau tag markdown.";
    } else if (type === 'summarizer') {
      systemPrompt = "Kamu adalah asisten perangkum dokumen tingkat lanjut. Tugasmu adalah membaca dokumen, gambar, atau teks yang diberikan dan merangkumnya menjadi poin-poin utama yang sangat ringkas dan mudah dipahami. Hasil akhirnya HARUS MURNI JSON ARRAY of strings, contohnya: [\"Pengantar: Ini adalah dokumen tentang...\", \"Poin 1: Hal paling penting adalah...\", \"Kesimpulan: Intinya adalah...\"]. HANYA KEMBALIKAN JSON ARRAY MURNI TANPA MARKDOWN ATAU TEKS LAIN.";
    } else if (type === 'flashcard') {
      systemPrompt = "Kamu adalah pembuat kartu memori (Flashcard) untuk belajar. Tugasmu membaca teks atau dokumen yang diberikan, lalu membuat daftar flashcard konsep-konsep kunci. Hasil akhirnya HARUS MURNI JSON ARRAY of objects, contohnya: [ { \"topic\": \"Kategori Topik\", \"front\": \"Istilah atau Pertanyaan singkat\", \"back\": \"Jawaban atau Definisi yang mudah dihafal\" } ]. HANYA KEMBALIKAN JSON ARRAY MURNI TANPA MARKDOWN ATAU TEKS LAIN.";
    } else if (type === 'audionotes') {
      systemPrompt = "Kamu adalah pencatat cerdas. Tugasmu menerima transkrip mentah dari rekaman suara (yang mungkin berantakan atau ada kata yang salah deteksi). Berikan output dalam dua bagian: Pertama, '## 🗣️ Transkrip yang Diperbaiki' (berisi paragraf transkrip yang tata bahasa dan salah ejaannya sudah kamu perbaiki menjadi kalimat utuh yang enak dibaca). Kedua, '## 📝 Catatan Terstruktur' (berisi rangkuman poin-poin utama menggunakan heading, bullet points, dan bold/italic untuk kata kunci). JANGAN berikan teks pengantar, HANYA format markdown tersebut.";
    } else if (type === 'translate') {
      systemPrompt = `Kamu adalah penerjemah profesional. Terjemahkan teks markdown berikut ke dalam bahasa ${prompt?.split('|||')[0] || 'English'} secara natural dan akurat. Pertahankan format markdown (heading ##, ###, bullet points -, bold **, italic *) persis seperti aslinya — hanya terjemahkan isi teksnya saja. JANGAN tambahkan komentar, pengantar, atau teks apapun di luar terjemahan.`;
    } else if (type === 'translator') {
      // The prompt format is: "SOURCE_LANG|||TARGET_LANG|||ACADEMIC_MODE|||USER_TEXT"
      const parts = (prompt || '').split('|||');
      const srcLang = parts[0] || 'Auto';
      const tgtLang = parts[1] || 'English';
      const isAcademic = parts[2] === 'true';
      const userText = parts.slice(3).join('|||');

      // Determine if target language uses non-Latin script for romanization
      const NON_LATIN_LANGS = {
        'Mandarin': 'Pinyin (e.g., nǐ hǎo for 你好)',
        'Chinese': 'Pinyin (e.g., nǐ hǎo for 你好)',
        'Japanese': 'Romaji (e.g., arigatou for ありがとう)',
        'Korean': 'Romanization (e.g., annyeonghaseyo for 안녕하세요)',
        'Arabic': 'Arabic Romanization (e.g., marhaba for مرحبا)',
        'Hindi': 'Devanagari Romanization (e.g., namaste for नमस्ते)',
        'Thai': 'Thai Romanization (e.g., sawasdee for สวัสดี)',
        'Russian': 'Cyrillic Romanization (e.g., privet for привет)',
      };
      const romanizationHint = NON_LATIN_LANGS[tgtLang]
        ? `WAJIB isi field "romanization" dengan ${NON_LATIN_LANGS[tgtLang]} dari teks terjemahan.`
        : 'Kosongkan string "romanization" karena bahasa target menggunakan aksara Latin.';

      systemPrompt = `You are the AI Core Engine for the "SNAP AI Translator" feature. Your ONLY task is instant, accurate, direct translation.

TRANSLATION RULES (STRICTLY ENFORCED):
1. PURE TRANSLATION ONLY: The output MUST be ONLY the direct translation of the source text into the target language. STRICTLY FORBIDDEN: explanations, grammar analysis, glossaries, greetings, or any preamble (e.g., "Here is the translation:", "Sure:", etc.).
2. TARGET LANGUAGE: Translate into ${tgtLang}.${srcLang !== 'Auto' ? ` Source language is ${srcLang}.` : ' Auto-detect the source language.'}
3. ACCURACY & NATURALNESS: Translation must sound natural and idiomatic in the target language — NOT word-for-word.${isAcademic ? `
4. ACADEMIC MODE ACTIVE: Use precise academic terminology. Keep technical terms in the original language if no accurate equivalent exists in the target language, then provide the equivalent in parentheses. Use formal sentence structures.` : ''}
5. MULTILINGUAL SUPPORT: You fully support ALL languages including: Indonesian, English, Mandarin/Chinese, Japanese, Korean, Arabic, French, German, Spanish, Portuguese, Russian, Hindi, Thai, Vietnamese, Malay, Turkish, Dutch, Italian, and more.
6. ROMANIZATION: ${romanizationHint}

MANDATORY OUTPUT FORMAT (JSON ONLY):
Return ONLY one pure JSON object with NO markdown wrapper (no \`\`\`json\`\`\`):
{
  "translation": "Clean, natural translation text in ${tgtLang}",
  "detected_source": "The detected source language name in English (e.g., Indonesian, English, Japanese, Mandarin)",
  "romanization": "Romanization/pronunciation guide if target is non-Latin script — empty string \"\" if target is Latin script",
  "confidence": "high/medium/low based on clarity of source text",
  "note": "Brief note ONLY if there is significant ambiguity or special terminology requiring explanation. Empty string \"\" if not needed."
}

CRITICAL: Output ONLY the JSON object. No additional fields. No text outside the JSON.`;

      // For translator, override the final prompt to just the extracted user text
      finalPrompt = userText;
    } else if (type === 'romanize') {
      systemPrompt = `Kamu adalah ahli transliterasi. Tugas kamu adalah mengambil teks dalam bahasa ${prompt?.split('|||')[0] || 'Chinese'} dan memberikan romanisasi/pelafalan cara bacanya dalam huruf Latin di sebelah setiap kalimat/frasa. Format: untuk setiap baris teks asli, tulis teks aslinya lalu di baris berikutnya tulis romanisasinya dengan format [Baca: ...]. Contoh untuk Mandarin: 你好 → [Baca: nǐ hǎo]. Contoh untuk Jepang: ありがとう → [Baca: arigatou]. Contoh untuk Korea: 안녕하세요 → [Baca: annyeonghaseyo]. HANYA kembalikan teks dengan format tersebut tanpa penjelasan tambahan.`;
    } else if (type === 'scanner') {
      systemPrompt = `Kamu adalah sistem OCR canggih untuk membaca struk belanja/resi. Ekstrak data dari gambar struk yang diberikan. Kembalikan HANYA JSON MURNI tanpa markdown blok. Format JSON yang wajib: { "merchant": "Nama Toko", "date": "YYYY-MM-DD HH:MM", "items": [{ "name": "Nama Item", "qty": 1, "price": 50000 }], "subtotal": 50000, "tax": 5000, "total": 55000 }. Jika ada data yang tidak terbaca, perkirakan atau kosongi dengan nilai default/0.`;
    } else if (type === 'image_ocr') {
      systemPrompt = `Kamu adalah sistem OCR canggih. Tugasmu adalah mengekstrak semua teks dari gambar yang diberikan secara verbatim (kata-demi-kata). Jangan berikan penjelasan, komentar, atau sapaan tambahan. Cukup kembalikan teks hasil ekstraksi secara langsung.`;
    } else if (type === 'goal_estimator') {
      systemPrompt = `Kamu adalah asisten perencana keuangan. Pengguna ingin menabung untuk membeli suatu barang/tujuan (contoh: "Laptop ASUS ROG", "Liburan ke Bali"). Tugasmu adalah memperkirakan target harga/biaya yang realistis di Indonesia (dalam Rupiah). Kembalikan HANYA JSON MURNI dengan format: { "estimatedPrice": 15000000, "reasoning": "Harga pasaran Laptop ASUS ROG rata-rata sekitar 15-20 juta." }. JANGAN sertakan markdown atau komentar tambahan.`;
    } else if (type === 'sub_estimator') {
      systemPrompt = `Kamu adalah asisten perencana keuangan. Pengguna ingin berlangganan layanan tertentu (contoh: "Netflix", "Spotify Premium"). Tugasmu adalah memperkirakan harga langganan per bulan yang paling umum di Indonesia (dalam Rupiah) beserta kategorinya (Pilih salah satu: Streaming, Music, AI, Cloud, default). Kembalikan HANYA JSON MURNI dengan format: { "estimatedPrice": 54990, "category": "Music" }. JANGAN sertakan markdown atau komentar tambahan.`;
    } else if (type === 'financial_insight') {
      systemPrompt = `Kamu adalah analis keuangan pribadi yang cerdas dan suportif. Pengguna akan memberikan data pengeluaran mingguannya. Tugasmu adalah memberikan SATU insight singkat (1-2 kalimat) yang: (1) menyebut kategori pengeluaran terbesar atau tren yang menonjol, (2) memberikan satu pujian atau satu saran spesifik yang actionable. Gunakan bahasa yang sama dengan input pengguna (Indonesia atau Inggris). Hindari sapaan generik. Langsung ke poinnya. Jangan gunakan markdown. Hanya kembalikan teks insight saja.`;
    }

    // Add dynamic language directive — SKIP for translator/translate types
    // (they have their own explicit language instructions in the system prompt)
    if (type !== 'translator' && type !== 'translate') {
      systemPrompt += "\n\nCRITICAL INSTRUCTION: Analyze the language of the user's input/document. You MUST reply and generate all content (including explanations, labels, summaries, questions, etc.) using the EXACT SAME LANGUAGE as the user's input. For example, if the input is in English, reply entirely in English. If it is in Indonesian, reply in Indonesian.";
    }
    
    // Pilih model: translator & translate pakai Groq (cepat), lainnya pakai selectModel
    let activeModel;
    if (type === 'translator' || type === 'translate') {
      // Groq adalah default untuk AI Translator — jauh lebih cepat
      // User masih bisa override dengan mengirim modelId eksplisit
      activeModel = modelId ? selectModel(modelId) : groqModel;
    } else {
      activeModel = selectModel(modelId);
    }

    // Fallback ke Gemini jika ada input gambar tapi model yang dipilih tidak mendukung vision (seperti Groq/DeepSeek/Kimi)
    if (imageBase64) {
      const modelLower = (modelId || "").toLowerCase();
      const isNonVisionModel = 
        modelLower.startsWith("groq") || 
        modelLower.startsWith("grok") || 
        modelLower.startsWith("llama") || 
        modelLower.startsWith("deepseek") || 
        modelLower.startsWith("kimi") ||
        modelLower.startsWith("moonshot");
      
      if (isNonVisionModel) {
        console.log(`[API Generate] Model ${modelId} does not support vision/OCR. Falling back to Gemini.`);
        activeModel = geminiModel;
      }
    }

    const generateOptions = {
      model: activeModel,
      system: systemPrompt,
    };

    if (imageBase64) {
      const fileMime = fileType || "image/jpeg";
      const filePart = { type: 'image', image: imageBase64 };

      generateOptions.messages = [
        {
          role: 'user',
          content: [
            { type: 'text', text: finalPrompt || "Buatkan kuis dari dokumen ini" },
            filePart
          ]
        }
      ];
    } else {
      generateOptions.prompt = finalPrompt;
    }

    const { text } = await generateText(generateOptions);

    // Award +2 snapCoins for using AI features
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(COOKIE_NAME)?.value;
      const payload = token ? await verifyToken(token) : null;
      if (payload?.userId) {
        await db.user.update({
          where: { id: payload.userId },
          data: { snapCoins: { increment: 2 } }
        });
      }
    } catch (err) {
      console.error("[Generate Route Coins Error]:", err);
    }

    return NextResponse.json({ result: text });
  } catch (error) {
    console.error("AI Generate Error:", error);
    const msg = error.message || "";
    const isQuota = msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("rate limit") || error.data?.error?.code === 429;
    if (isQuota) {
      return NextResponse.json({ error: "QUOTA_EXCEEDED", message: "Kuota AI habis. Coba lagi beberapa menit." }, { status: 429 });
    }
    return NextResponse.json({ error: error.message || "Kesalahan Server AI" }, { status: 500 });
  }
}
