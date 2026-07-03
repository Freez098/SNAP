import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

function localMidnight(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function localDateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = payload.userId;

    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let newStreak = user.studyStreak;
    let shouldUpdate = false;

    if (!user.lastStudyDate) {
      // First time studying
      newStreak = 1;
      shouldUpdate = true;
    } else {
      const todayMidnight = localMidnight(new Date());
      const lastMidnight = localMidnight(user.lastStudyDate);
      const diffTime = todayMidnight.getTime() - lastMidnight.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Streak continues!
        newStreak = user.studyStreak + 1;
        shouldUpdate = true;
      } else if (diffDays > 1) {
        // Streak broken, reset to 1
        newStreak = 1;
        shouldUpdate = true;
      }
      // If diffDays is 0 (today) or negative, we don't update anything
    }

    if (shouldUpdate) {
      await db.user.update({
        where: { id: userId },
        data: {
          studyStreak: newStreak,
          lastStudyDate: new Date()
        }
      });
    }

    return NextResponse.json({
      success: true,
      studyStreak: newStreak,
      lastStudyDate: user.lastStudyDate
    });
  } catch (error) {
    console.error("Learning Activity Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
