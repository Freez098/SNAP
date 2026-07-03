import { NextResponse } from "next/server";
import db from "@/lib/db";
import prisma from "@/lib/prisma";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";
import { google } from "@/lib/ai-engine";
import { generateText } from "ai";

// ─── helper: get DB client ─────────────────────────────
const getDB = () => prisma;

// ─── helper: auto-create planner items from roadmap tasks ─
async function syncRoadmapToPlanner(userId, roadmapId, topic, tasks) {
  const D = getDB();
  // Distribute tasks across upcoming days starting from tomorrow
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + 1);
  baseDate.setHours(0, 0, 0, 0);

  let dayOffset = 0;
  for (const task of tasks) {
    const targetDate = new Date(baseDate);
    targetDate.setDate(baseDate.getDate() + dayOffset);

    // Find or create a DailySchedule for that date
    const nextDay = new Date(targetDate);
    nextDay.setDate(targetDate.getDate() + 1);

    let schedule = await D.dailySchedule.findFirst({
      where: { userId, date: { gte: targetDate, lt: nextDay } }
    });

    if (!schedule) {
      schedule = await D.dailySchedule.create({
        data: { userId, date: targetDate, prompt: `🗺️ Auto dari Roadmap: ${topic}` }
      });
    }

    // Create schedule item linked back to roadmap task
    await D.scheduleItem.create({
      data: {
        scheduleId: schedule.id,
        roadmapTaskId: task.id,
        time: "09:00",
        task: `🗺️ [${topic}] ${task.title.replace(/\[.*?\]\s*/, "")}`,
        done: false,
      }
    });

    dayOffset += task.estimatedDays || 1;
  }
}

export async function GET(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const roadmapId = searchParams.get("id");

    if (roadmapId) {
      const D = getDB();
      const roadmap = await D.studyRoadmap.findUnique({ where: { id: parseInt(roadmapId) } });
      if (!roadmap || roadmap.userId !== payload.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const tasks = await D.dailyTask.findMany({
        where: { roadmapId: parseInt(roadmapId) },
        orderBy: [{ phase: "asc" }, { order: "asc" }],
        include: { scheduleItems: { select: { id: true } } }
      });
      return NextResponse.json({ tasks });
    }

    const D = getDB();
    const roadmaps = await D.studyRoadmap.findMany({
      where: { userId: payload.userId },
      include: { tasks: { select: { id: true, done: true, phase: true } } }
    });
    return NextResponse.json({ roadmaps });
  } catch (error) {
    console.error("[Roadmap GET]", error);
    return NextResponse.json({ error: "Gagal memuat data" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const D = getDB();

    // ── AI GENERATE ROADMAP (Full Milestone + Sub-steps) ──────
    if (body.action === "generate_ai") {
      const { roadmapId, topic } = body;

      // Verify ownership
      const roadmapRecord = await D.studyRoadmap.findUnique({ where: { id: parseInt(roadmapId) } });
      if (!roadmapRecord || roadmapRecord.userId !== payload.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      // Clean old tasks
      await D.dailyTask.deleteMany({ where: { roadmapId: parseInt(roadmapId) } });

      const systemPrompt = `Kamu adalah seorang expert career & learning strategist. Buatkan sebuah ROADMAP VISUAL (gambaran besar perjalanan) untuk topik: "${topic}".

Roadmap ini harus menggambarkan perjalanan dari NOL hingga MAHIR/TUJUAN, dibagi dalam FASE-FASE BESAR (milestone utama). Setiap fase memiliki 3-5 sub-langkah konkrit.

Kembalikan HANYA JSON array murni tanpa markdown, seperti ini:
[
  {
    "phase": 1,
    "phaseTitle": "🚀 Nama Fase (singkat, max 3 kata)",
    "phaseDescription": "Deskripsi 1 kalimat tentang tujuan fase ini.",
    "steps": [
      { "order": 1, "title": "Judul singkat langkah", "description": "Penjelasan 1-2 kalimat konkrit.", "estimatedDays": 3 },
      { "order": 2, "title": "...", "description": "...", "estimatedDays": 2 }
    ]
  },
  { "phase": 2, ... },
  { "phase": 3, ... }
]

Aturan PENTING:
- Buat 4-6 fase total (tidak lebih)
- Setiap fase berisi TEPAT 3-5 sub-langkah
- estimatedDays per langkah antara 1-5 hari (realistis)
- Nama fase pakai emoji yang relevan di awal
- Topik-spesifik, bukan generik
- Fase harus berurutan secara logis (dari dasar → mahir)
- phaseTitle HARUS singkat (max 3 kata setelah emoji)`;

      const { text } = await generateText({
        model: google("gemini-2.5-flash"),
        prompt: `Buat roadmap visual milestone untuk: ${topic}`,
        system: systemPrompt,
      });

      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error("AI response invalid");
      const phases = JSON.parse(jsonMatch[0]);

      const createdTasks = [];
      for (const ph of phases) {
        for (const step of ph.steps) {
          const task = await D.dailyTask.create({
            data: {
              roadmapId: parseInt(roadmapId),
              phase: ph.phase,
              phaseTitle: ph.phaseTitle,
              order: step.order,
              title: step.title,
              description: step.description || null,
              estimatedDays: step.estimatedDays || 1,
              day: ph.phase,
              done: false,
            }
          });
          createdTasks.push(task);
        }
      }

      // Auto-sync to planner
      try {
        await syncRoadmapToPlanner(payload.userId, parseInt(roadmapId), topic, createdTasks);
      } catch (syncErr) {
        console.warn("[Roadmap] Planner sync failed (non-critical):", syncErr.message);
      }

      return NextResponse.json({ success: true, count: createdTasks.length, phases: phases.length });
    }

    // ── AI EXPLAIN TASK ──────────────────────────────────────
    if (body.action === "explain_task") {
      const { title, topic, lang } = body;
      const { text } = await generateText({
        model: google("gemini-2.5-flash"),
        system: "Kamu adalah mentor belajar yang sabar dan pintar. Berikan penjelasan singkat, jelas, dan motivatif. Selalu gunakan emoji relevan. Format dengan bullet points jika perlu.",
        prompt: `Jelaskan langkah belajar berikut dalam konteks mempelajari "${topic}":\n\nLangkah: "${title}"\n\nBerikan:\n1. Apa yang akan dipelajari (2-3 poin utama)\n2. Mengapa langkah ini penting\n3. Tips praktis untuk menguasainya\n4. Perkiraan waktu yang dibutuhkan`,
      });
      return NextResponse.json({ explanation: text });
    }

    // ── ADD MANUAL TASK ──────────────────────────────────────
    if (body.action === "add_task") {
      const { roadmapId, title, phase } = body;
      const existing = await D.dailyTask.findMany({ where: { roadmapId: parseInt(roadmapId), phase: phase || 1 } });
      const task = await D.dailyTask.create({
        data: {
          roadmapId: parseInt(roadmapId),
          title,
          phase: phase || 1,
          order: existing.length + 1,
          day: phase || 1,
          done: false
        }
      });
      return NextResponse.json({ task });
    }

    // ── CREATE NEW ROADMAP ───────────────────────────────────
    const { topic, goal, totalDays } = body;
    const roadmap = await D.studyRoadmap.create({
      data: {
        userId: payload.userId,
        topic,
        goal: goal || null,
        totalDays: parseInt(totalDays) || 30,
      }
    });
    await D.user.update({
      where: { id: payload.userId },
      data: { snapCoins: { increment: 15 } }
    });
    return NextResponse.json({ roadmap });

  } catch (error) {
    console.error("[Roadmap POST]", error);
    return NextResponse.json({ error: "Gagal memproses: " + error.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const D = getDB();

    if (body.action === "toggle_task") {
      const { id, isCompleted } = body;
      // Verify ownership via roadmap
      const task = await D.dailyTask.findUnique({ where: { id }, include: { roadmap: true } });
      if (!task || task.roadmap.userId !== payload.userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      await D.dailyTask.update({ where: { id }, data: { done: isCompleted } });
      if (isCompleted) {
        await D.user.update({
          where: { id: payload.userId },
          data: { snapCoins: { increment: 10 } }
        });
      }
      return NextResponse.json({ success: true });
    }

    if (body.action === "increment") {
      const { id } = body;
      const roadmap = await D.studyRoadmap.findUnique({ where: { id } });
      if (!roadmap || roadmap.userId !== payload.userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      await D.studyRoadmap.update({ where: { id }, data: { completedDays: { increment: 1 } } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const D = getDB();
    const roadmap = await D.studyRoadmap.findUnique({ where: { id: body.id } });
    if (!roadmap || roadmap.userId !== payload.userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    await D.studyRoadmap.delete({ where: { id: body.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
