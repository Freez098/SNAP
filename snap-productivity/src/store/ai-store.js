import { create } from "zustand";

export const useAiStore = create((set) => ({
  provider: "gemini",
  setProvider: (provider) => set({ provider }),
}));
