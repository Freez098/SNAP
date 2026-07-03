import { NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  // 1. Validasi token otorisasi Vercel Cron untuk keamanan
  const authHeader = request.headers.get("authorization");
  const expectedToken = process.env.CRON_SECRET;

  if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 2. Lakukan query ringan ke database agar koneksi Supabase tetap aktif
    await db.user.findFirst({
      select: { id: true }
    });

    return NextResponse.json({
      success: true,
      message: "Database successfully pinged. Supabase is active.",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Supabase keep-alive error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
