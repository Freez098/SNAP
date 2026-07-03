import { google, selectModel } from '@/lib/ai-engine';
import { streamText } from 'ai';
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const { messages, conversationId, modelId } = await req.json();

    if (conversationId) {
      const lastUserMsg = messages.filter(m => m.role === 'user').pop();
      if (lastUserMsg) {
        await db.chatMessage.create({
          data: {
            role: 'user',
            content: lastUserMsg.content,
            conversationId: parseInt(conversationId)
          }
        });
      }
    }

    // Award +2 snapCoins for using Study Buddy AI Chat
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
      console.error("[Chat Route Coins Error]:", err);
    }

    const result = await streamText({
      model: selectModel(modelId),
      messages,
      system: "Kamu adalah AI Study Buddy yang pintar, ramah, dan asyik diajak diskusi oleh mahasiswa. Gunakan bahasa Indonesia yang santai tapi edukatif. Selalu berikan penjelasan terstruktur dengan contoh analogi. Jika ada rumus atau coding, gunakan format markdown.\n\nPENTING: Di baris paling akhir dari jawabanmu, kamu HARUS memberikan 3 rekomendasi pertanyaan lanjutan singkat yang relevan dengan topik, dengan format persis seperti ini (gunakan | sebagai pemisah):\nSUGGESTION: [pertanyaan 1] | [pertanyaan 2] | [pertanyaan 3]",
      onFinish: async (event) => {
        if (conversationId) {
          await db.chatMessage.create({
            data: {
              role: 'assistant',
              content: event.text,
              conversationId: parseInt(conversationId)
            }
          });
        }
      }
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("AI Error:", error);
    
    const msg = error.message || "";
    const isQuotaError = msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("rate limit") || (error.data?.error?.code === 429);
    
    if (isQuotaError) {
      return new Response(
        JSON.stringify({ 
          error: "QUOTA_EXCEEDED",
          message: "Token AI habis. Silakan coba lagi beberapa saat atau hubungi admin untuk upgrade quota."
        }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "AI_ERROR", message: error.message || "Kesalahan Server AI" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
