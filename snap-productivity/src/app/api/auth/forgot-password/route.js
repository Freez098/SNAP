import { NextResponse } from "next/server";
import db from "@/lib/db";
import { sendResetPasswordEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email wajib diisi." },
        { status: 400 }
      );
    }

    // 1. Cari user berdasarkan email
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      // Demi keamanan, tetap beri respons sukses agar tidak terdeteksi email mana yang terdaftar
      // Tapi kita tidak mengirim email
      return NextResponse.json({
        success: true,
        message: "Jika email terdaftar, kode reset akan dikirimkan.",
      });
    }

    // 2. Generate kode OTP reset
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Simpan kode ke database
    await db.user.update({
      where: { id: user.id },
      data: { verificationCode },
    });

    // 4. Kirim email
    const mailResult = await sendResetPasswordEmail(email, verificationCode);

    if (!mailResult.success) {
      return NextResponse.json(
        { error: "Gagal mengirim email reset. Coba lagi nanti." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Kode reset telah dikirim ke email Anda.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Kesalahan server internal." },
      { status: 500 }
    );
  }
}
