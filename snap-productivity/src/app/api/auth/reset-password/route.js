import { NextResponse } from "next/server";
import db from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { email, code, newPassword } = await request.json();

    if (!email || !code || !newPassword) {
      return NextResponse.json(
        { error: "Email, kode, dan password baru wajib diisi." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    // 1. Cari user dan verifikasi kode
    const user = await db.user.findUnique({ where: { email } });

    if (!user || user.verificationCode !== code) {
      return NextResponse.json(
        { error: "Kode verifikasi salah atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    // 2. Hash password baru
    const hashed = await hashPassword(newPassword);

    // 3. Update password dan hapus kode verifikasi
    await db.user.update({
      where: { id: user.id },
      data: {
        password: hashed,
        verificationCode: null, // Hapus kode agar tidak bisa dipakai lagi
      },
    });

    return NextResponse.json({
      success: true,
      message: "Password berhasil diperbarui. Silakan login.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Kesalahan server internal." },
      { status: 500 }
    );
  }
}
