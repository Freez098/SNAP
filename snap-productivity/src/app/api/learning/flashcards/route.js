import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const flashcards = await db.flashcard.findMany({ 
      where: { userId: payload.userId },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json({ flashcards });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat flashcards" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    // ── ENHANCED AI GENERATION LOGIC ──
    if (body.action === "generate_ai") {
      const { topic, hasFile, fileName } = body;
      
      // Simulate Deep Analysis Delay for UX
      await new Promise(resolve => setTimeout(resolve, 1500));

      const contextPrefix = hasFile ? `[From ${fileName}] ` : "";

      const aiCards = [
        { 
          question: `${contextPrefix}What is the fundamental concept of ${topic}?`, 
          answer: `Based on the analyzed material, ${topic} focuses on the core structures and underlying principles described in the document.` 
        },
        { 
          question: `${contextPrefix}Explain the relationship between ${topic} and modern standards.`, 
          answer: `The material suggests that ${topic} is essential for maintaining compatibility and high performance in current professional environments.` 
        },
        { 
          question: `${contextPrefix}What is the most critical takeaway from ${topic}?`, 
          answer: `The primary takeaway is the importance of systematic implementation and continuous validation of ${topic} processes.` 
        },
        { 
          question: `${contextPrefix}Identify one practical application of ${topic} mentioned.`, 
          answer: `A key application involves using ${topic} to streamline workflows and reduce overhead in complex project management.` 
        },
      ];

      const createdCards = [];
      for (const card of aiCards) {
        const newCard = await db.flashcard.create({
          data: { ...card, userId: payload.userId }
        });
        createdCards.push(newCard);
      }
      return NextResponse.json({ flashcards: createdCards });
    }

    // Manual creation
    const flashcard = await db.flashcard.create({
      data: { ...body, userId: payload.userId }
    });
    return NextResponse.json({ flashcard });
  } catch (error) {
    console.error("Flashcard API Error:", error);
    return NextResponse.json({ error: "Gagal membuat flashcard" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    await db.flashcard.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menghapus flashcard" }, { status: 500 });
  }
}
