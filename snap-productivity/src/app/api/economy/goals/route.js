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

    const goals = await db.savingGoal.findMany({ where: { userId: payload.userId } });
    
    const user = await db.user.findUnique({ where: { id: payload.userId } });

    return NextResponse.json({ goals, balance: user?.balance || 0 });
  } catch (error) {
    console.error("GET goals error:", error);
    return NextResponse.json({ error: "Gagal memuat goals" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const { title, targetAmount, targetDate, icon } = data;
    if (!title || !targetAmount || !targetDate) {
      return NextResponse.json({ error: "title, targetAmount, dan targetDate wajib diisi." }, { status: 400 });
    }
    const goal = await db.savingGoal.create({
      data: {
        title: String(title).substring(0, 255),
        targetAmount: parseFloat(targetAmount) || 0,
        targetDate: new Date(targetDate),
        icon: icon ? String(icon).substring(0, 10) : null,
        userId: payload.userId,
      }
    });
    return NextResponse.json({ goal });
  } catch (error) {
    console.error("POST goal error:", error);
    return NextResponse.json({ error: "Gagal membuat goal" }, { status: 500 });
  }
}

// PUT = deposit savings (deduct from balance, add to savedAmount)
export async function PUT(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const id = parseInt(body.id);
    const depositAmount = parseFloat(body.amount);

    if (!id || isNaN(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    if (!depositAmount || depositAmount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

    const goal = await db.savingGoal.findUnique({ where: { id } });
    if (!goal) return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    // Verify ownership (prevent IDOR)
    if (goal.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check user balance
    const user = await db.user.findUnique({ where: { id: payload.userId } });
    if ((user?.balance || 0) < depositAmount) {
      return NextResponse.json({ error: "Saldo tidak mencukupi" }, { status: 400 });
    }

    // Deduct from user balance
    await db.user.update({
      where: { id: payload.userId },
      data: { balance: { decrement: depositAmount } }
    });

    // Add to goal savedAmount
    await db.savingGoal.update({
      where: { id },
      data: { savedAmount: { increment: depositAmount } }
    });

    // Create expense record
    await db.expense.create({
      data: {
        description: `Nabung: ${goal.title}`,
        amount: depositAmount,
        category: "Bills",
        emoji: goal.icon || "🎯",
        userId: payload.userId
      }
    });

    const updated = await db.savingGoal.findUnique({ where: { id } });

    // Check if goal is reached/completed
    let coinsEarned = 0;
    if (updated.savedAmount >= updated.targetAmount) {
      coinsEarned = 30; // Large point reward
      await db.user.update({
        where: { id: payload.userId },
        data: { snapCoins: { increment: coinsEarned } }
      });
    }

    return NextResponse.json({ success: true, goal: updated, coinsEarned });
  } catch (error) {
    console.error("PUT goal deposit error:", error);
    return NextResponse.json({ error: error.message || "Gagal nabung" }, { status: 500 });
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

    const goalToDelete = await db.savingGoal.findUnique({ where: { id } });
    if (!goalToDelete) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Verify ownership (prevent IDOR)
    if (goalToDelete.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await db.savingGoal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE goal error:", error);
    return NextResponse.json({ error: "Gagal hapus goal" }, { status: 500 });
  }
}
