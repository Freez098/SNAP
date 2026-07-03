import db from "@/lib/db";
import { verifyToken } from "./auth";

export async function getUserFromToken(token) {
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload?.userId) return null;

  try {
    const user = await db.user.findUnique({
      where: { id: Number(payload.userId) },
    });
    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      nim: user.nim,
      faculty: user.faculty,
      avatar: user.avatar,
      balance: user.balance,
      monthlyBudget: user.monthlyBudget,
      createdAt: user.createdAt,
    };
  } catch (error) {
    console.error("getUserFromToken error:", error.message);
    return null;
  }
}
