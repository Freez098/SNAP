import { create } from "zustand";

export const useLangStore = create((set) => ({
  lang: "EN", // Default: English
  setLang: (lang) => {
    if (typeof window !== "undefined") localStorage.setItem("snap_lang", lang);
    set({ lang });
  },
  toggleLang: () =>
    set((state) => {
      // Cycle through EN -> ID -> ZH
      let next = "EN";
      if (state.lang === "EN") next = "ID";
      else if (state.lang === "ID") next = "ZH";
      else next = "EN";

      if (typeof window !== "undefined") localStorage.setItem("snap_lang", next);
      return { lang: next };
    }),
  initLang: () => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("snap_lang");
      if (saved) {
        set({ lang: saved });
      } else {
        set({ lang: "EN" });
      }
    }
  },
}));
