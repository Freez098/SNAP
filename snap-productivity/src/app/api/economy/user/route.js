import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function PUT(req) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { balance, monthlyBudget } = await req.json();
    
    const user = await db.user.update({
      where: { id: payload.userId },
      data: {
        balance: parseFloat(balance) || 0,
        monthlyBudget: parseFloat(monthlyBudget) || 0
      }
    });
    
    return NextResponse.json({ success: true, user });
  } catch (error) {
    return NextResponse.json({ error: "Gagal mengupdate data ekonomi" }, { status: 500 });
  }
}
