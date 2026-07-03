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

    const subs = await db.subscription.findMany({ where: { userId: payload.userId } });
    return NextResponse.json({ subscriptions: subs });
  } catch (error) {
    console.error("GET subscriptions error:", error);
    return NextResponse.json({ error: "Gagal memuat subscriptions" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const { name, amount, category, icon, nextBillDate } = data;
    if (!name || !amount || !category || !nextBillDate) {
      return NextResponse.json({ error: "name, amount, category, dan nextBillDate wajib diisi." }, { status: 400 });
    }
    const sub = await db.subscription.create({
      data: {
        name: String(name).substring(0, 255),
        amount: parseFloat(amount) || 0,
        category: String(category).substring(0, 100),
        icon: icon ? String(icon).substring(0, 10) : null,
        nextBillDate: new Date(nextBillDate),
        userId: payload.userId,
      }
    });
    return NextResponse.json({ subscription: sub });
  } catch (error) {
    console.error("POST subscription error:", error);
    return NextResponse.json({ error: "Gagal menambah subscription" }, { status: 500 });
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
    if (!id || isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

    const sub = await db.subscription.findUnique({ where: { id } });
    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Verify ownership (prevent IDOR)
    if (sub.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.subscription.delete({ where: { id } });

    // Create a log in expenses so the cancellation is recorded in transaction history
    await db.expense.create({
      data: {
        description: `Berhenti Langganan: ${sub.name}`,
        amount: 0,
        category: "Bills",
        emoji: "❌",
        userId: payload.userId
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE subscription error:", error);
    return NextResponse.json({ error: "Gagal menghapus subscription" }, { status: 500 });
  }
}

// PUT = Process billing (deduct balance when billing date arrives)
export async function PUT(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const id = parseInt(body.id);
    const sub = await db.subscription.findUnique({ where: { id } });
    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Verify ownership (prevent IDOR)
    if (sub.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Deduct balance
    await db.user.update({
      where: { id: payload.userId },
      data: { balance: { decrement: sub.amount } }
    });

    // Advance nextBillDate
    let nextDate;
    if (body.nextBillDate) {
      nextDate = new Date(body.nextBillDate);
    } else {
      nextDate = new Date(sub.nextBillDate);
      nextDate.setDate(nextDate.getDate() + 30);
    }

    await db.subscription.update({
      where: { id },
      data: { nextBillDate: nextDate }
    });

    // Also create an expense record for tracking
    await db.expense.create({
      data: {
        description: `${sub.name} Subscription`,
        amount: sub.amount,
        category: "Bills",
        emoji: sub.icon || "💳",
        userId: payload.userId
      }
    });

    return NextResponse.json({ success: true, nextBillDate: nextDate });
  } catch (error) {
    console.error("PUT subscription billing error:", error);
    return NextResponse.json({ error: error.message || "Gagal proses billing" }, { status: 500 });
  }
}
