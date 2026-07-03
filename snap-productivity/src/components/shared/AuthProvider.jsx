"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";

/**
 * AuthProvider — dijalankan di sisi client saat app pertama dimuat.
 * Tugasnya: fetch user dari server (/api/auth/me) dan simpan ke store.
 * Ini memastikan session tetap aktif walau halaman di-refresh.
 */
export default function AuthProvider({ children }) {
  const { fetchUser } = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return children;
}
