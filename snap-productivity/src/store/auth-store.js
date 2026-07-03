"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      frameColor: "var(--purple-400)", // Default Neon Color

      setUser: (userData) => set({ user: userData }),
      setFrameColor: (color) => set({ frameColor: color }),

      logout: async () => {
        // Hapus cookie di server
        await fetch("/api/auth/logout", { method: "POST" });
        set({ user: null });
      },

      fetchUser: async () => {
        try {
          const res = await fetch("/api/auth/me");
          if (res.ok) {
            const data = await res.json();
            set({ user: data.user });
          } else {
            set({ user: null });
          }
        } catch {
          set({ user: null });
        }
      },

      isLoggedIn: () => get().user !== null,
    }),
    {
      name: "snap-auth",
      // Simpan user dan frameColor di localStorage
      partialize: (state) => ({ user: state.user, frameColor: state.frameColor }),
    }
  )
);
