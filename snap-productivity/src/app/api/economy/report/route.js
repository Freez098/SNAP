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
    console.error("Report API Error:", error);
    return NextResponse.json({ error: "Gagal memuat data laporan" }, { status: 500 });
  }
}
