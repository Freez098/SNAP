import { NextResponse } from "next/server";
import db from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    // Validasi input
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nama, email, dan password wajib diisi." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    // Cek apakah email sudah terdaftar
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah digunakan. Silakan login." },
        { status: 409 }
      );
    }

    // Hash password & buat kode verifikasi
    const hashed = await hashPassword(password);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Simpan user baru ke database
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashed,
        monthlyBudget: 0,
        isVerified: false,
        verificationCode,
      },
    });

    // Kirim email verifikasi
    const mailResult = await sendVerificationEmail(email, verificationCode);

    if (!mailResult.success) {
      console.error("Mail failed:", mailResult.error);
      return NextResponse.json(
        { error: "Akun dibuat, tapi gagal kirim email OTP. Pastikan email dan sandi aplikasi Gmail sudah benar." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      needsVerification: true,
      message: "Kode verifikasi telah dikirim ke email Anda.",
      email: user.email,
    });
  } catch (error) {
    console.error("Register error detail:", error.message, error.stack);
    return NextResponse.json(
      { error: `Kesalahan server: ${error.message}` },
      { status: 500 }
    );
  }
}
