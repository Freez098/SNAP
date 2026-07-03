import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const {
      coinsEarned = 0,
      modeType = "MANUAL",
      taskName = "General Focus Session",
      durationSeconds = 1500,
      distractionCount = 0,
      associatedTaskId = null,
      associatedTaskType = null, // "SCHEDULE" | "ROADMAP" | "PLANNER"
    } = await req.json();

    // 1. Calculate task completion coins if a task was synced
    let taskCoins = 0;
    if (associatedTaskId && associatedTaskType) {
      const rawId = parseInt(associatedTaskId);
      
      if (associatedTaskType === "SCHEDULE") {
        await db.scheduleItem.update({
          where: { id: rawId },
          data: { done: true }
        });
        taskCoins = 5;
      } else if (associatedTaskType === "ROADMAP") {
        // Find the first incomplete task of this roadmap
        const firstIncompleteTask = await db.studyRoadmap.findUnique({
          where: { id: rawId }
        }).tasks({
          where: { done: false },
          orderBy: [
            { phase: "asc" },
            { order: "asc" },
            { id: "asc" }
          ],
          take: 1
        });

        if (firstIncompleteTask && firstIncompleteTask.length > 0) {
          await db.studyRoadmap.update({
            where: { id: rawId },
            data: {
              tasks: {
                update: {
                  where: { id: firstIncompleteTask[0].id },
                  data: { done: true }
                }
              }
            }
          });
          taskCoins = 10;
        }
      } else if (associatedTaskType === "PLANNER") {
        // Find the first incomplete step of this project
        const firstIncompleteStep = await db.project.findUnique({
          where: { id: rawId }
        }).steps({
          where: { done: false },
          orderBy: { id: "asc" },
          take: 1
        });

        if (firstIncompleteStep && firstIncompleteStep.length > 0) {
          await db.project.update({
            where: { id: rawId },
            data: {
              steps: {
                update: {
                  where: { id: firstIncompleteStep[0].id },
                  data: { done: true }
                }
              }
            }
          });
          taskCoins = 5;

          // Re-calculate project progress
          const project = await db.project.findUnique({
            where: { id: rawId },
            include: { steps: true }
          });
          const doneCount = project.steps.filter(s => s.done).length;
          const progress = Math.round((doneCount / project.steps.length) * 100);
          await db.project.update({
            where: { id: rawId },
            data: { progress }
          });

          if (progress === 100) {
            taskCoins += 20; // Project complete bonus!
          }
        }
      }
    }

    const totalCoinsGained = coinsEarned + taskCoins;

    // Save focus session record
    const session = await db.focusSession.create({
      data: {
        userId: payload.userId,
        modeType,
        taskName,
        durationSeconds,
        distractionCount,
        coinsEarned: totalCoinsGained,
      },
    });

    // Add coins to user
    let updatedUser = null;
    if (totalCoinsGained > 0) {
      updatedUser = await db.user.update({
        where: { id: payload.userId },
        data: { snapCoins: { increment: totalCoinsGained } },
        select: { snapCoins: true },
      });
    } else {
      updatedUser = await db.user.findUnique({
        where: { id: payload.userId },
        select: { snapCoins: true },
      });
    }

    return NextResponse.json({
      success: true,
      session,
      snapCoins: updatedUser?.snapCoins ?? 0,
      taskCoinsGained: totalCoinsGained - coinsEarned,
    });
  } catch (error) {
    console.error("[Focus Complete] Error:", error);
    return NextResponse.json({ error: "Gagal menyimpan sesi fokus" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Fetch history, user coins, and pending tasks in parallel
    const [sessions, user, scheduleSchedules, roadmapRoadmaps, plannerProjects] = await Promise.all([
      db.focusSession.findMany({
        where: { userId: payload.userId },
        orderBy: { completedAt: "desc" },
        take: 10,
      }),
      db.user.findUnique({
        where: { id: payload.userId },
        select: { snapCoins: true },
      }),
      db.dailySchedule.findMany({
        where: { userId: payload.userId },
        include: { items: { where: { done: false } } }
      }),
      db.studyRoadmap.findMany({
        where: { userId: payload.userId },
        include: { tasks: { where: { done: false } } }
      }),
      db.project.findMany({
        where: { userId: payload.userId },
        include: { steps: { where: { done: false } } }
      })
    ]);

    console.log("[Focus GET] User ID:", payload.userId);
    console.log("[Focus GET] Schedules count:", scheduleSchedules.length);
    console.log("[Focus GET] Roadmaps count:", roadmapRoadmaps.length);
    console.log("[Focus GET] Projects count:", plannerProjects.length);

    // Build unified pending tasks list
    const pendingTasks = [];

    // 1. Process Daily Schedule items (keep individual since they are distinct daily tasks)
    scheduleSchedules.forEach(s => {
      s.items.forEach(item => {
        if (!item.task.includes("[Resting]")) {
          pendingTasks.push({
            id: `schedule-${item.id}`,
            type: "SCHEDULE",
            title: `📅 [Jadwal] ${item.task.replace(/\[.*?\]\s*/, "")}`,
            rawId: item.id
          });
        }
      });
    });

    // 2. Process Roadmap Tasks (grouped by parent Roadmap topic)
    roadmapRoadmaps.forEach(r => {
      const incompleteCount = r.tasks.filter(t => !t.done).length;
      if (incompleteCount > 0) {
        pendingTasks.push({
          id: `roadmap-${r.id}`,
          type: "ROADMAP",
          title: `🗺️ [Roadmap] ${r.topic} (${incompleteCount} langkah tersisa)`,
          rawId: r.id
        });
      }
    });

    // 3. Process Planner Steps (grouped by parent Project title)
    plannerProjects.forEach(p => {
      const incompleteCount = p.steps.filter(s => !s.done).length;
      if (incompleteCount > 0) {
        pendingTasks.push({
          id: `planner-${p.id}`,
          type: "PLANNER",
          title: `📁 [Proyek] ${p.title} (${incompleteCount} langkah tersisa)`,
          rawId: p.id
        });
      }
    });

    console.log("[Focus GET] Compiled pendingTasks:", JSON.stringify(pendingTasks, null, 2));

    return NextResponse.json({
      sessions,
      snapCoins: user?.snapCoins ?? 0,
      pendingTasks
    });
  } catch (error) {
    console.error("[Focus GET] Error:", error);
    return NextResponse.json({ error: "Gagal memuat data fokus" }, { status: 500 });
  }
}
