import { NextResponse } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";
import { google } from "@/lib/ai-engine";
import { generateText } from "ai";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");
    const weekStartParam = searchParams.get("weekStart");
    const idParam = searchParams.get("id");

    // Fetch weekly schedules
    if (weekStartParam) {
      const ws = new Date(weekStartParam);
      const we = new Date(ws);
      we.setDate(ws.getDate() + 7);
      
      const schedules = await prisma.dailySchedule.findMany({
        where: { userId: payload.userId, date: { gte: ws, lt: we } },
        include: { 
          items: { 
            orderBy: { time: "asc" },
            include: {
              roadmapTask: {
                include: {
                  roadmap: true
                }
              }
            }
          } 
        }
      });
      return NextResponse.json({ schedules });
    }

    // Fetch all schedules for history
    if (!dateParam && !idParam) {
      const schedules = await prisma.dailySchedule.findMany({
        where: { userId: payload.userId },
        orderBy: { date: "desc" },
        include: { items: true }
      });
      return NextResponse.json({ schedules });
    }

    // Fetch specific schedule
    let schedule = null;
    if (idParam) {
      schedule = await prisma.dailySchedule.findUnique({
        where: { id: parseInt(idParam) },
        include: {
          items: {
            orderBy: { time: "asc" },
            include: {
              roadmapTask: {
                include: {
                  roadmap: true
                }
              }
            }
          }
        }
      });
    } else if (dateParam) {
      // Find by exact date (date string YYYY-MM-DD)
      const targetDate = new Date(dateParam);
      // To compare dates exactly, we can just find all and filter, or use bounds
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      schedule = await prisma.dailySchedule.findFirst({
        where: {
          userId: payload.userId,
          date: {
            gte: targetDate,
            lt: nextDay
          }
        },
        include: {
          items: {
            orderBy: { time: "asc" },
            include: {
              roadmapTask: {
                include: {
                  roadmap: true
                }
              }
            }
          }
        }
      });
    }

    return NextResponse.json({ schedule });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memuat jadwal" }, { status: 500 });
  }
}

const parseCategory = (taskStr) => {
  if (!taskStr) return { category: "Resting", displayTask: "+ Resting", subText: "" };
  const fullMatch = taskStr.match(/^\[([^\]]+)\]\s*([^|]+)(?:\|\s*(.*))?$/);
  if (fullMatch) {
    return {
      category: fullMatch[1],
      displayTask: fullMatch[2].trim(),
      subText: fullMatch[3] ? fullMatch[3].trim() : ""
    };
  }
  const simpleMatch = taskStr.match(/^\[([^\]]+)\]\s*(.*)$/);
  if (simpleMatch) {
    return {
      category: simpleMatch[1],
      displayTask: simpleMatch[2].trim(),
      subText: ""
    };
  }
  return {
    category: "Resting",
    displayTask: taskStr,
    subText: ""
  };
};

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    if (body.action === "generate_daily_ai") {
      const { selectedDate, optimizationMode, userInputMateri } = body;
      const targetDate = new Date(selectedDate);
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      // Find existing daily schedule
      let schedule = await prisma.dailySchedule.findFirst({
        where: {
          userId: payload.userId,
          date: {
            gte: targetDate,
            lt: nextDay
          }
        },
        include: { items: true }
      });

      const gridHours = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

      // Map existing schedule to pass to AI
      let existingSchedule = [];
      if (schedule && schedule.items.length > 0) {
        const itemMap = {};
        schedule.items.forEach(item => {
          itemMap[item.time] = item;
        });

        existingSchedule = gridHours.map(time => {
          const item = itemMap[time];
          if (item) {
            const { category, displayTask, subText } = parseCategory(item.task);
            return {
              time,
              task_title: displayTask,
              category: category || "Resting",
              sub_text: subText || ""
            };
          } else {
            return {
              time,
              task_title: "+ Resting",
              category: "Resting",
              sub_text: ""
            };
          }
        });
      } else {
        existingSchedule = gridHours.map(time => ({
          time,
          task_title: "+ Resting",
          category: "Resting",
          sub_text: ""
        }));
      }

      const exampleJson = JSON.stringify({
        status: "success",
        selected_date: selectedDate,
        optimization_mode: optimizationMode,
        daily_schedule: [
          { time: "08:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "09:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "10:00", task_title: "Study Session: Game Development", category: "Study Session", sub_text: "Sub: Pahami Apa itu Game Dev" },
          { time: "11:00", task_title: "Assignment: Deadline S.D. Report", category: "Assignment", sub_text: "Catatan: Upload sebelum jam 12" },
          { time: "12:00", task_title: "Health: Makan Siang", category: "Health", sub_text: "" },
          { time: "13:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "14:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "15:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "16:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
          { time: "17:00", task_title: "+ Resting", category: "Resting", sub_text: "" },
        ]
      }, null, 2);

      const systemPrompt = [
        "Anda adalah AI Day Scheduler yang cerdas. Tugas utama Anda adalah mengelola, menyusun, atau mengoptimalkan agenda harian jam demi jam untuk tanggal spesifik yang dipilih oleh pengguna di kalender.",
        "",
        "Berikut adalah variabel dinamis yang dikirimkan berdasarkan interaksi pengguna di UI:",
        "- SELECTED_DATE: \"" + selectedDate + "\" (Format: YYYY-MM-DD)",
        "- OPTIMIZATION_MODE: \"" + optimizationMode + "\" (Pilihan: \"Full Generate\" [buat dari awal] ATAU \"AI Day Optimizer\" [hanya isi slot kosong])",
        "- USER_INPUT_MATERI: \"" + (userInputMateri || "") + "\" (Materi kuliah, tugas, atau catatan yang dimasukkan user)",
        "- EXISTING_SCHEDULE: " + JSON.stringify(existingSchedule) + " (Array data jadwal jam-jaman yang sudah di-set manual oleh user di tanggal tersebut. Berupa array kosong [] jika mode \"Full Generate\")",
        "",
        "ATURAN STRUKTUR DATA HARIAN (WAJIB DIPATUHI):",
        "1. Grid Waktu Mutlak: Anda WAJIB menghasilkan tepat 10 slot waktu secara berurutan tanpa ada yang terlewat: \"08:00\", \"09:00\", \"10:00\", \"11:00\", \"12:00\", \"13:00\", \"14:00\", \"15:00\", \"16:00\", \"17:00\".",
        "2. Logika \"AI Day Optimizer\":",
        "   - Jika OPTIMIZATION_MODE bernilai \"AI Day Optimizer\", baca data dari EXISTING_SCHEDULE.",
        "   - Anda JANGAN PERNAH mengubah atau menghapus slot jam yang sudah diisi manual oleh user (Kategori selain \"Resting\").",
        "   - Anda hanya boleh mengubah slot jam yang tadinya bernilai \"+ Resting\" menjadi \"Study Session\" atau \"Assignment\" berdasarkan analisis USER_INPUT_MATERI.",
        "3. Kebijakan Slot Kosong (Default): Jika pada jam tertentu tidak ada aktivitas penting, isi dengan task_title: \"+ Resting\" dan category: \"Resting\" serta sub_text: \"\".",
        "4. Standarisasi Kategori UI: Kelompokkan aktivitas ke dalam salah satu kategori berikut untuk penyesuaian warna otomatis di frontend:",
        "   - \"Study Session\" : Untuk belajar materi, membaca laporan, dsb (Aksen: Ungu).",
        "   - \"Assignment\" : Untuk pengerjaan tugas kelompok, deadline, proyek (Aksen: Hijau).",
        "   - \"Health\" : Untuk istirahat makan siang atau aktivitas kebugaran (Aksen: Kuning).",
        "   - \"Resting\" : Untuk waktu luang/kosong. Judul wajib \"+ Resting\" (Aksen: Abu-abu gelap).",
        "",
        "OUTPUT FORMAT:",
        "Respons Anda harus berupa JSON murni tanpa pembuka atau penutup markdown. Jangan ada teks komentar atau basa-basi apa pun di luar struktur JSON ini.",
        "",
        "Contoh struktur JSON hasil akhir yang wajib Anda kembalikan:",
        exampleJson,
      ].join("\n");

      const userPrompt = "Buatkan jadwal harian untuk tanggal " + selectedDate + " dengan mode " + optimizationMode + ".";

      const { text } = await generateText({
        model: google("gemini-2.5-flash"),
        prompt: userPrompt,
        system: systemPrompt,
      });

      const cleanText = text.replace(new RegExp("```json|```", "g"), "").trim();
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("AI response invalid - no JSON object found");
      const parsed = JSON.parse(jsonMatch[0]);

      if (!parsed.daily_schedule || !Array.isArray(parsed.daily_schedule)) {
        throw new Error("AI response missing daily_schedule array");
      }

      if (!schedule) {
        schedule = await prisma.dailySchedule.create({
          data: {
            userId: payload.userId,
            date: targetDate,
            prompt: userInputMateri || "AI Generated Schedule"
          }
        });
      } else {
        await prisma.scheduleItem.deleteMany({
          where: { scheduleId: schedule.id }
        });
        await prisma.dailySchedule.update({
          where: { id: schedule.id },
          data: { prompt: userInputMateri || "AI Generated Schedule" }
        });
      }

      for (const slot of parsed.daily_schedule) {
        const cat = slot.category || "Resting";
        const title = slot.task_title || "+ Resting";
        const sub = slot.sub_text || "";
        const taskStr = "[" + cat + "] " + title + (sub ? " | " + sub : "");

        await prisma.scheduleItem.create({
          data: {
            scheduleId: schedule.id,
            time: slot.time,
            task: taskStr,
            done: false
          }
        });
      }

      return NextResponse.json({ success: true, daily_schedule: parsed.daily_schedule });
    }

    if (body.action === "save_slot") {
      const { dateStr, time, originalTime, taskTitle, category, subText } = body;
      const targetDate = new Date(dateStr);
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      let schedule = await prisma.dailySchedule.findFirst({
        where: {
          userId: payload.userId,
          date: {
            gte: targetDate,
            lt: nextDay
          }
        }
      });

      if (!schedule) {
        schedule = await prisma.dailySchedule.create({
          data: {
            userId: payload.userId,
            date: targetDate,
            prompt: "Manual Entry"
          }
        });
      }

      const searchTime = originalTime || time;
      const existingItem = await prisma.scheduleItem.findFirst({
        where: {
          scheduleId: schedule.id,
          time: searchTime
        }
      });

      const taskStr = "[" + category + "] " + taskTitle + (subText ? " | " + subText : "");

      let item;
      if (existingItem) {
        item = await prisma.scheduleItem.update({
          where: { id: existingItem.id },
          data: { task: taskStr, time: time }
        });
      } else {
        item = await prisma.scheduleItem.create({
          data: {
            scheduleId: schedule.id,
            time,
            task: taskStr,
            done: false
          }
        });
      }

      return NextResponse.json({ success: true, item });
    }

    if (body.action === "generate_ai") {
      // Keep support for generate_ai just in case
      const { topikUtama, deadlineTugas, rutinitasKesehatan, dateStr } = body;
      return NextResponse.json({ success: true, message: "Use generate_daily_ai instead" });
    }

    if (body.action === "add_manual") {
      const { time, task, dateStr } = body;
      const targetDate = new Date(dateStr);
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      let schedule = await prisma.dailySchedule.findFirst({
        where: { userId: payload.userId, date: { gte: targetDate, lt: nextDay } }
      });

      if (!schedule) {
        schedule = await prisma.dailySchedule.create({
          data: { userId: payload.userId, date: targetDate, prompt: "Manual Entry" }
        });
      }

      const item = await prisma.scheduleItem.create({
        data: {
          scheduleId: schedule.id,
          time,
          task,
          done: false
        }
      });

      return NextResponse.json({ success: true, item });
    }

  } catch (error) {
    console.error("API POST Error:", error);
    return NextResponse.json({ 
      error: "Gagal memproses jadwal: " + (error.message || "Unknown error"), 
      stack: error.stack 
    }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, done, task, time } = await req.json();
    
    // If task and time are provided, it's an edit, otherwise it's a toggle
    if (task !== undefined && time !== undefined) {
      await prisma.scheduleItem.update({ where: { id }, data: { task, time } });
    } else {
      await prisma.scheduleItem.update({ where: { id }, data: { done } });
      if (done) {
        await prisma.user.update({
          where: { id: payload.userId },
          data: { snapCoins: { increment: 5 } }
        });
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API PATCH Error:", error);
    return NextResponse.json({ 
      error: "Gagal update item jadwal: " + (error.message || "Unknown error")
    }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (id) {
      await prisma.scheduleItem.delete({ where: { id: parseInt(id) } });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API DELETE Error:", error);
    return NextResponse.json({ error: "Gagal hapus item jadwal: " + error.message }, { status: 500 });
  }
}
