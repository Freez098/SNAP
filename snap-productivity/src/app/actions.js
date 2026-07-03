"use server";

import { generateText } from "ai";
import { getActiveModel } from "@/lib/ai-engine";
import db from "@/lib/db";
import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/auth";
import { getUserFromToken } from "@/lib/user";

async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return await getUserFromToken(token);
  } catch {
    return null;
  }
}

export async function summarizeWithAI(text, format, provider = "gemini") {
  try {
    const prompt = `
      Anda adalah asisten akademik cerdas (SNAP AI). 
      Tolong rangkum teks berikut ini dengan baik.
      
      Format yang diminta: ${format === "bullets" ? "Poin-poin utama dengan sub-judul" : "Tabel perbandingan atau tabel informasi ringkas"}
      Teks:
      "${text}"

      Berikan hasil dalam format Markdown yang rapi.
    `;

    const model = getActiveModel(provider);

    const { text: result } = await generateText({
      model: model,
      prompt: prompt,
    });

    return { success: true, result };
  } catch (error) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Gagal menghubungi AI" };
  }
}

export async function optimizeWriting(text, provider = "gemini") {
  try {
    const prompt = `
      Anda adalah asisten penulisan cerdas. Analisis teks berikut dan berikan umpan balik (feedback).
      Kategorikan setiap feedback ke dalam salah satu tipe ini: 'error', 'warning', 'info', atau 'success'.
      Berikan juga versi teks yang telah diperbaiki.
      
      Balas dengan format JSON murni TANPA markdown block (tanpa \`\`\`json), formatnya:
      {
        "feedback": [
          { "type": "error", "line": "Bagian teks", "issue": "Penjelasan masalah" }
        ],
        "improvedText": "Versi teks lengkap yang lebih baik"
      }

      Teks yang dianalisis:
      "${text}"
    `;

    const model = getActiveModel(provider);

    const { text: result } = await generateText({
      model: model,
      prompt: prompt,
    });

    // Coba parsing hasil JSON
    let parsedData;
    try {
      const cleanJson = result
        .replace(/```json/gi, "")
        .replace(/```/gi, "")
        .trim();
      parsedData = JSON.parse(cleanJson);
    } catch (e) {
      console.error("Failed to parse AI JSON", result);
      return {
        success: false,
        error: "AI mengembalikan format yang tidak valid.",
      };
    }

    return { success: true, data: parsedData };
  } catch (error) {
    console.error("AI Error:", error);
    return { success: false, error: error.message || "Gagal menghubungi AI" };
  }
}

// === DATABASE ACTIONS ===

export async function getExpenses() {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const expenses = await db.expense.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
      take: 20,
    });
    return { success: true, data: expenses };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function parseAndSaveExpense(text, provider = "gemini") {
  try {
    // 1. Panggil AI untuk ekstrak entitas
    const prompt = `
      Anda adalah asisten keuangan cerdas. Analisis kalimat input pengeluaran pengguna berikut.
      Ekstrak informasi menjadi JSON dengan struktur berikut TANPA markdown block (tanpa \`\`\`json):
      {
        "description": "Nama barang/jasa",
        "amount": Angka pengeluaran (number, tanpa koma/titik string, misal 25000),
        "category": "Kategori pengeluaran (misal: Food, Transport, Entertainment, Bills, Shopping, dll)",
        "emoji": "Satu emoji yang mewakili pengeluaran ini"
      }
      
      Aturan konversi angka: 
      - "25k" atau "25rb" = 25000
      - "cepek" = 100000
      - "goceng" = 5000
      
      Teks input pengguna:
      "${text}"
    `;

    const model = getActiveModel(provider);
    const { text: result } = await generateText({
      model: model,
      prompt: prompt,
    });

    // 2. Parsing JSON dari AI
    const cleanJson = result
      .replace(/```json/gi, "")
      .replace(/```/gi, "")
      .trim();
    const expenseData = JSON.parse(cleanJson);

    // 3. Simpan ke database via Prisma
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Unauthorized" };

    const newExpense = await db.expense.create({
      data: {
        description: expenseData.description,
        amount: Number(expenseData.amount),
        category: expenseData.category,
        emoji: expenseData.emoji || "💸",
        userId: user.id,
      },
    });

    return { success: true, data: newExpense };
  } catch (error) {
    console.error("Expense Error:", error);
    return {
      success: false,
      error: error.message || "Gagal memproses pengeluaran",
    };
  }
}
