import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = payload.userId;

    // ── ECONOMY DATA ──
    const user = await db.user.findUnique({ where: { id: userId } });
    const allExpenses = await db.expense.findMany({ 
      where: { userId },
      orderBy: { date: "desc" }
    });
    const totalSpent = allExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const recentExpenses = allExpenses.slice(0, 10);
    
    const categoriesMap = {};
    allExpenses.forEach(e => {
      categoriesMap[e.category] = (categoriesMap[e.category] || 0) + e.amount;
    });
    const categoryBreakdown = Object.entries(categoriesMap).map(([name, amount]) => ({
      name,
      amount,
      color: name === "Food" ? "#fb7185" : name === "Transport" ? "#60a5fa" : "#34d399"
    }));

    // ── LEARNING DATA ──
    const roadmaps = await db.roadmap.findMany({ 
      where: { userId },
      include: { tasks: true }
    });
    const flashcards = await db.flashcard.findMany({ where: { userId } });
    const projects = await db.project.findMany({ where: { userId } });
    const savingGoals = await db.savingGoal.findMany({ where: { userId } });
    
    // Ambil roadmap terbaru sebagai "Active Roadmap"
    const activeRoadmapRaw = roadmaps.length > 0 ? roadmaps[roadmaps.length - 1] : null;
    let activeRoadmap = null;
    if (activeRoadmapRaw) {
      const totalSteps = activeRoadmapRaw.tasks.length;
      const completedSteps = activeRoadmapRaw.tasks.filter(t => t.done).length;
      activeRoadmap = {
        id: activeRoadmapRaw.id,
        topic: activeRoadmapRaw.topic,
        goal: activeRoadmapRaw.goal,
        totalSteps,
        completedSteps
      };
    }

    // ── SUBSCRIPTIONS ──
    const subscriptions = await db.subscription.findMany({ where: { userId } });
    const now = new Date();
    const sortedSubs = [...subscriptions].sort(
      (a, b) => new Date(a.nextBillDate) - new Date(b.nextBillDate)
    );
    const nextDueSub = sortedSubs.length > 0 ? sortedSubs[0] : null;
    const daysUntilNextBill = nextDueSub
      ? Math.ceil((new Date(nextDueSub.nextBillDate) - now) / (1000 * 60 * 60 * 24))
      : null;

    // ── TODAY'S SCHEDULE ──
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayScheduleRow = await prisma.dailySchedule.findFirst({
      where: {
        userId,
        date: { gte: todayStart, lte: todayEnd }
      },
      include: { items: { orderBy: { time: "asc" } } }
    });

    const scheduleItems = todayScheduleRow?.items || [];
    const totalTasks = scheduleItems.filter(i => !i.task.includes("+ Resting")).length;
    const doneTasks = scheduleItems.filter(i => !i.task.includes("+ Resting") && i.done).length;

    return NextResponse.json({
      economy: {
        balance: user.balance,
        monthlyBudget: user.monthlyBudget,
        dailyLimit: user.dailyLimit,
        totalSpent,
        recentExpenses,
        categoryBreakdown,
        totalSavingGoals: savingGoals.length
      },
      learning: {
        totalRoadmaps: roadmaps.length,
        activeRoadmap,
        totalFlashcards: flashcards.length,
        masteredCards: flashcards.filter(c => c.mastered).length,
        studyStreak: user.studyStreak || 0,
        totalProjects: projects.length
      },
      subscriptions: {
        total: subscriptions.length,
        nextDueName: nextDueSub?.name || null,
        nextDueIcon: nextDueSub?.icon || null,
        daysUntilNextBill,
        monthlyTotal: subscriptions.reduce((acc, s) => acc + s.amount, 0)
      },
      schedule: {
        totalTasks,
        doneTasks,
        hasScheduleToday: !!todayScheduleRow
      }
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return NextResponse.json({ error: "Gagal memuat statistik" }, { status: 500 });
  }
}
