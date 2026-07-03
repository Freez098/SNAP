import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

const REWARD_VALUES = {
  QUIZ_COMPLETED: 15,
  FLASHCARD_MASTERED: 2,
  AUDIO_NOTE_CREATED: 5,
  ROADMAP_CREATED: 15,
};

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { actionType } = await req.json();
    const coins = REWARD_VALUES[actionType] || 0;

    if (coins > 0) {
      const updatedUser = await db.user.update({
        where: { id: payload.userId },
        data: { snapCoins: { increment: coins } },
        select: { snapCoins: true }
      });
      return NextResponse.json({ success: true, snapCoins: updatedUser.snapCoins, coinsAdded: coins });
    }

    return NextResponse.json({ success: false, message: "Invalid action type or 0 coins" });
  } catch (error) {
    console.error("[Rewards API Error]:", error);
    return NextResponse.json({ error: "Gagal memproses reward koin" }, { status: 500 });
  }
}
