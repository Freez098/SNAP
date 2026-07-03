import { NextResponse } from "next/server";
import db from "@/lib/db";
import { signToken, buildTokenCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { error: "Email dan kode verifikasi wajib diisi." },
        { status: 400 }
      );
    }

    // 1. Cari user berdasarkan email
    const user = await db.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    // 2. Bandingkan kode
    if (user.verificationCode !== code) {
      return NextResponse.json(
        { error: "Kode verifikasi salah. Coba lagi." },
        { status: 400 }
      );
    }

    // 3. Update status verifikasi & hapus kode
    await db.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationCode: null,
      },
    });

    // 4. Buat JWT & langsung login
    const token = await signToken({ userId: user.id, email: user.email });

    const response = NextResponse.json({
      success: true,
      message: "Verifikasi berhasil! Selamat datang di SNAP.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        nim: user.nim,
        faculty: user.faculty,
        balance: user.balance,
        monthlyBudget: user.monthlyBudget,
      },
    });

    response.headers.set("Set-Cookie", buildTokenCookie(token));
    return response;
  } catch (error) {
    console.error("Verify error detail:", error.message, error.stack);
    return NextResponse.json(
      { error: `Kesalahan server: ${error.message}` },
      { status: 500 }
    );
  }
}
