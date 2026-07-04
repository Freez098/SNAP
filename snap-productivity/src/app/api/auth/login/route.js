import { NextResponse } from "next/server";
import db from "@/lib/db";
import { comparePassword, signToken, buildTokenCookie } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    // 1. Cari user berdasarkan email
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    // 2. Verifikasi password
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    // Khusus akun arwin@tester.com bypass verifikasi OTP dan langsung masuk
    if (email.toLowerCase() === "arwin@tester.com") {
      const token = await signToken({ userId: user.id, email: user.email });
      const response = NextResponse.json({
        success: true,
        needsVerification: false,
        message: "Login berhasil! Selamat datang di SNAP.",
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
    }

    // 3. Generate kode OTP baru setiap kali login
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    await db.user.update({
      where: { id: user.id },
      data: { verificationCode },
    });

    // 4. Kirim email OTP
    const mailResult = await sendVerificationEmail(user.email, verificationCode);

    if (!mailResult.success) {
      return NextResponse.json(
        { error: `Gagal mengirim email OTP: ${mailResult.error || "Cek konfigurasi Gmail Anda di Vercel"}` },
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
    console.error("Login error detail:", error.message, error.stack);
    return NextResponse.json(
      { error: `Kesalahan server: ${error.message}` },
      { status: 500 }
    );
  }
}
