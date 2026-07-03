import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

/** Return midnight LOCAL time for a given Date, as a new Date */
function localMidnight(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Return the LOCAL date string "YYYY-MM-DD" for consistent bucketing */
function localDateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export async function GET(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = payload.userId;
    const user = await db.user.findUnique({ where: { id: userId } });

    // ── Week offset (0 = this week, -1 = last week, etc.) ──────────────────────
    const url = new URL(req.url);
    const weekOffset = parseInt(url.searchParams.get("weekOffset") || "0", 10);

    const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    // Build selected-week window using LOCAL midnight to avoid tz issues
    // weekEnd = today (local midnight) + offset weeks
    const weekEnd = localMidnight(new Date());
    weekEnd.setDate(weekEnd.getDate() + weekOffset * 7);

    // weekStart = 6 days before weekEnd (inclusive 7-day window)
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekEnd.getDate() - 6);

    // Previous week window (directly before selected week)
    const prevWeekEnd = new Date(weekStart);
    prevWeekEnd.setDate(weekStart.getDate() - 1);
    const prevWeekStart = new Date(prevWeekEnd);
    prevWeekStart.setDate(prevWeekEnd.getDate() - 6);

    // weekEnd + 1 day boundary (exclusive upper bound for filtering)
    const weekEndExclusive = new Date(weekEnd);
    weekEndExclusive.setDate(weekEnd.getDate() + 1);

    // ── Fetch all expenses ─────────────────────────────────────────────────────
    const allExpenses = await db.expense.findMany({
      where: { userId },
      orderBy: { date: "asc" },
    });

    const totalSpent = allExpenses.reduce((acc, e) => acc + e.amount, 0);

    // ── Build lookup map: "YYYY-MM-DD" → list of expenses ──────────────────────
    // Using localDateKey() avoids ANY getTime() equality issues
    const expensesByDay = {};
    allExpenses.forEach((e) => {
      const key = localDateKey(e.date);
      if (!expensesByDay[key]) expensesByDay[key] = [];
      expensesByDay[key].push(e);
    });

    // ── Selected-week daily spending ───────────────────────────────────────────
    const weeklySpending = [];
    for (let i = 0; i <= 6; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const key = localDateKey(d);
      const dayExpenses = expensesByDay[key] || [];
      const amount = dayExpenses.reduce((s, e) => s + e.amount, 0);
      weeklySpending.push({ day: dayNames[d.getDay()], amount });
    }

    const weeklyTotal = weeklySpending.reduce((s, d) => s + d.amount, 0);

    // ── Previous-week total ────────────────────────────────────────────────────
    let prevWeekTotal = 0;
    for (let i = 0; i <= 6; i++) {
      const d = new Date(prevWeekStart);
      d.setDate(prevWeekStart.getDate() + i);
      const key = localDateKey(d);
      prevWeekTotal += (expensesByDay[key] || []).reduce(
        (s, e) => s + e.amount,
        0
      );
    }

    // ── Category breakdown (this week only) ───────────────────────────────────
    const categoriesMap = {};
    for (let i = 0; i <= 6; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const key = localDateKey(d);
      (expensesByDay[key] || []).forEach((e) => {
        categoriesMap[e.category] = (categoriesMap[e.category] || 0) + e.amount;
      });
    }

    const colors = [
      "#fb7185", "#60a5fa", "#34d399", "#fbbf24",
      "#a78bfa", "#22d3ee", "#f97316",
    ];
    let colorIdx = 0;
    const categoryBreakdown = Object.entries(categoriesMap)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => {
        const pct =
          weeklyTotal > 0 ? Math.round((amount / weeklyTotal) * 100) : 0;
        const color = colors[colorIdx % colors.length];
        colorIdx++;
        return { category, amount, pct, color };
      });

    // ── AI Savings Score ───────────────────────────────────────────────────────
    const dailyLimit =
      user?.dailyLimit != null && user.dailyLimit > 0
        ? user.dailyLimit
        : 50000;
    const weeklyBudget = dailyLimit * 7;
    const spendRatio = weeklyBudget > 0 ? weeklyTotal / weeklyBudget : 0;

    let aiScore;
    if (spendRatio === 0)        aiScore = 100; // no spending this week
    else if (spendRatio <= 0.4)  aiScore = 95;
    else if (spendRatio <= 0.6)  aiScore = 85;
    else if (spendRatio <= 0.8)  aiScore = 72;
    else if (spendRatio <= 1.0)  aiScore = 60;
    else if (spendRatio <= 1.2)  aiScore = 42;
    else if (spendRatio <= 1.5)  aiScore = 25;
    else                          aiScore = 10;

    // ── Monthly summary ────────────────────────────────────────────────────────
    const monthStart = localMidnight(new Date());
    monthStart.setDate(1);
    const monthlyTotal = allExpenses
      .filter((e) => localMidnight(e.date).getTime() >= monthStart.getTime())
      .reduce((s, e) => s + e.amount, 0);

    // Debug log (remove after confirming fix)
    console.log(
      `[Analytics] weekOffset=${weekOffset} | weekStart=${localDateKey(weekStart)} weekEnd=${localDateKey(weekEnd)} | weeklyTotal=${weeklyTotal} | dailyLimit=${dailyLimit} | spendRatio=${spendRatio.toFixed(3)} | aiScore=${aiScore}`
    );

    return NextResponse.json({
      balance: user?.balance ?? 0,
      dailyLimit,
      weeklyTotal,
      prevWeekTotal,
      monthlyTotal,
      totalSpent,
      aiScore,
      spendRatio: Math.round(spendRatio * 100), // % of budget used
      weeklyBudget,
      categoryBreakdown,
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      weekOffset,
      weeklySpending,
    });
  } catch (error) {
    console.error("Economy Analytics Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data analitik" },
      { status: 500 }
    );
  }
}
