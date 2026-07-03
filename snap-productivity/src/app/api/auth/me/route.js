import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import db from "@/lib/db";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const payload = await verifyToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // AMBIL DATA TERBARU DARI MYSQL
    // Ini memastikan jika user diedit di Workbench, aplikasi langsung update
    const user = await db.user.findUnique({
      where: { id: payload.userId }
    });

    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    // Kembalikan data user (tanpa password)
    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        faculty: user.faculty,
        avatar: user.avatar,
        balance: user.balance,
        monthlyBudget: user.monthlyBudget,
        createdAt: user.createdAt,
      }
    });
  } catch (error) {
    console.error("Auth Me API Error:", error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
