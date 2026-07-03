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

    const expenses = await db.expense.findMany({ 
      where: { userId: payload.userId },
      orderBy: { date: "desc" }
    });
    return NextResponse.json({ expenses });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat pengeluaran" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const { description, amount, category, emoji } = data;

    if (!description || !amount || !category) {
      return NextResponse.json({ error: "description, amount, dan category wajib diisi." }, { status: 400 });
    }

    const expense = await db.expense.create({
      data: {
        description: String(description).substring(0, 255),
        amount: parseFloat(amount) || 0,
        category: String(category).substring(0, 100),
        emoji: emoji ? String(emoji).substring(0, 10) : null,
        userId: payload.userId,
      }
    });
    // Deduct from balance and award +2 snapCoins
    await db.user.update({
      where: { id: payload.userId },
      data: { 
        balance: { decrement: parseFloat(data.amount) || 0 },
        snapCoins: { increment: 2 }
      }
    });
    
    return NextResponse.json({ expense });
  } catch (error) {
    console.error("POST expense error:", error);
    return NextResponse.json({ error: "Gagal menambah pengeluaran" }, { status: 500 });
  }
}

// ── DELETE METHOD ──
export async function DELETE(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const id = parseInt(body.id);
    if (!id || isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    
    // Find expense and verify ownership (prevent IDOR)
    const expenseToDelete = await db.expense.findUnique({ where: { id } });
    if (!expenseToDelete) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (expenseToDelete.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete expense
    await db.expense.delete({ where: { id } });

    // Refund balance
    await db.user.update({
      where: { id: payload.userId },
      data: { balance: { increment: expenseToDelete.amount } }
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE expense error:", error);
    return NextResponse.json({ error: error.message || "Gagal menghapus pengeluaran" }, { status: 500 });
  }
}
