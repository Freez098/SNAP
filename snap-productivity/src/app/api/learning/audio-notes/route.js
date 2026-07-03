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

    const notes = await db.audioNote.findMany({
      where: { userId: payload.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("GET audio notes error:", error);
    return NextResponse.json({ error: "Gagal memuat history catatan" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { title, rawTranscript, aiSummary, translatedText } = body;

    if (!rawTranscript) {
      return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
    }

    const note = await db.audioNote.create({
      data: {
        title: title || "Audio Note",
        rawTranscript,
        aiSummary: aiSummary || null,
        translatedText: translatedText || null,
        userId: payload.userId,
      },
    });

    // Award +3 snapCoins
    await db.user.update({
      where: { id: payload.userId },
      data: { snapCoins: { increment: 3 } }
    });

    return NextResponse.json({ success: true, note });
  } catch (error) {
    console.error("POST audio note error:", error);
    return NextResponse.json({ error: "Gagal menyimpan catatan" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const id = parseInt(body.id);

    if (!id || isNaN(id)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    // Verify ownership (prevent IDOR)
    const noteToDelete = await db.audioNote.findUnique({ where: { id } });
    if (!noteToDelete) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (noteToDelete.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.audioNote.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE audio note error:", error);
    return NextResponse.json({ error: "Gagal menghapus catatan" }, { status: 500 });
  }
}
