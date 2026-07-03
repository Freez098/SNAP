import { NextResponse } from "next/server";
import { generateText } from "ai";
import { selectModel, geminiModel } from "@/lib/ai-engine";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const {
      focus_mode_type = "MANUAL",
      current_task = "General Focus Session",
      session_state = "IN_PROGRESS",
      elapsed_time = "00:00",
      distraction_count = 0,
      modelId,
    } = await req.json();

    // Calculate coins based on gamification rules
    let coins_credited = 0;
    let wallet_sync_status = "PENDING";
    let reward_text = "";

    if (session_state === "COMPLETED_FOCUS") {
      coins_credited = 25;
      if (distraction_count === 0) coins_credited += 10; // Perfect Focus bonus
      wallet_sync_status = "CREDITED";
      reward_text =
        distraction_count === 0
          ? `🏆 Perfect Focus! +${coins_credited} SNAP Coins ditambahkan ke Wallet kamu.`
          : `✅ Sesi selesai! +${coins_credited} SNAP Coins ditambahkan ke Wallet kamu.`;
    } else if (session_state === "DISTRACTED") {
      coins_credited = -5;
      wallet_sync_status = "PENALIZED";
      reward_text = `⚠️ Gangguan terdeteksi! -5 koin dipotong dari potensi reward kamu.`;
    }

    // Build mood
    const moodMap = {
      START_FOCUS: "Focused",
      IN_PROGRESS: "Focused",
      DISTRACTED: "Warning",
      COMPLETED_FOCUS: "Proud",
      BREAK_TIME: "Relaxed",
    };
    const mood = moodMap[session_state] || "Focused";

    // Build system prompt
    const systemPrompt = `Anda adalah "SNAP Focus Warden" — AI companion produktivitas yang futuristik, tegas, namun tetap suportif.
Karakter Anda: pelatih produktivitas generasi berikutnya yang menggunakan nada yang dinamis sesuai kondisi pengguna.

ATURAN WAJIB:
1. Jika focus_mode_type = "TASK_BOUND": buat pesan yang SANGAT spesifik tentang tugas "${current_task}".
2. Jika focus_mode_type = "MANUAL": buat pesan yang lebih universal tentang pentingnya fokus dan menghargai waktu.
3. Jika session_state = "DISTRACTED": nada TEGAS dan menyentil, ingatkan pengguna untuk kembali fokus.
4. Jika session_state = "COMPLETED_FOCUS": nada BANGGA dan merayakan, apresiasi pencapaian.
5. Jika session_state = "BREAK_TIME": nada SANTAI dan menyarankan istirahat yang tepat.
6. Jika session_state = "START_FOCUS" atau "IN_PROGRESS": nada MEMOTIVASI dan menyemangati.
7. Pesan HARUS dalam Bahasa Indonesia, maksimal 2-3 kalimat, natural dan personal.
8. HANYA kembalikan teks pesan saja, tanpa JSON, tanpa markdown.`;

    const userPrompt = `focus_mode_type: ${focus_mode_type}
current_task: ${current_task}
session_state: ${session_state}
elapsed_time: ${elapsed_time}
distraction_count: ${distraction_count}

Berikan pesan companion AI sesuai kondisi di atas.`;

    let ai_message = "";
    try {
      const model = selectModel(modelId);
      const result = await generateText({
        model,
        system: systemPrompt,
        prompt: userPrompt,
        maxTokens: 150,
      });
      ai_message = result.text.trim();
    } catch (aiErr) {
      // Fallback messages
      const fallbacks = {
        START_FOCUS: `Mode fokus dimulai! Saatnya berkonsentrasi pada "${current_task}". Saya akan pantau progres kamu! 🎯`,
        IN_PROGRESS: `${elapsed_time} sudah berlalu — pertahankan fokusmu! Setiap menit yang kamu investasikan sekarang adalah hasil nyata di masa depan. 💪`,
        DISTRACTED: `Hey! Kamu baru saja meninggalkan sesi. Kembali sekarang dan selesaikan apa yang sudah kamu mulai! ⚡`,
        COMPLETED_FOCUS: `LUAR BIASA! Kamu berhasil menyelesaikan sesi fokus penuh. ${distraction_count === 0 ? "Tanpa gangguan — sempurna!" : ""} 🏆`,
        BREAK_TIME: `Kerja bagus! Gunakan 5 menit ini untuk istirahat yang berkualitas — tegakkan badan, ambil nafas, minum air. ☕`,
      };
      ai_message = fallbacks[session_state] || fallbacks.IN_PROGRESS;
    }

    const response = {
      session_summary: {
        mode_used: focus_mode_type,
        state_applied: session_state,
        associated_task: current_task,
        distractions_recorded: distraction_count,
      },
      ai_companion: {
        mood,
        message: ai_message,
      },
      economy_rewards: {
        coins_credited,
        wallet_sync_status,
        reward_notification_text: reward_text,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[Focus Companion] Error:", error);
    return NextResponse.json({ error: "Gagal memproses Focus Companion" }, { status: 500 });
  }
}
