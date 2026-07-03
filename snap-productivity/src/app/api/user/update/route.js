import { NextResponse } from "next/server";
import db from "@/lib/db";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    const payload = token ? await verifyToken(token) : null;

    if (!payload?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, avatar, dailyLimit } = await request.json();

    const updateData = {};
    if (dailyLimit !== undefined) {
      const limitVal = parseFloat(dailyLimit);
      if (isNaN(limitVal) || limitVal < 0) {
        return NextResponse.json({ error: "Limit harus berupa angka positif." }, { status: 400 });
      }
      updateData.dailyLimit = limitVal;
    }
    if (name) {
      if (name.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });
      updateData.name = name;
    }
    
    if (avatar) {
      // Validasi sederhana untuk base64 (opsional tapi bagus)
      if (!avatar.startsWith("data:image")) {
        return NextResponse.json({ error: "Format gambar tidak valid." }, { status: 400 });
      }
      updateData.avatar = avatar;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "Tidak ada data yang diubah." }, { status: 400 });
    }

    const updatedUser = await db.user.update({
      where: { id: payload.userId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
