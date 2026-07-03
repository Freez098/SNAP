import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useModelStore = create(
  persist(
    (set) => ({
      // Default to the most stable API model
      model: "gemini-2.5-flash",
      exhaustedModels: [],
      
      setModel: (newModel) => set({ model: newModel }),
      setExhausted: (modelId, isExhausted) => set((state) => ({
        exhaustedModels: isExhausted 
          ? [...new Set([...state.exhaustedModels, modelId])]
          : state.exhaustedModels.filter(m => m !== modelId)
      })),
    }),
    {
      name: "snap-ai-model-storage",
    }
  )
);
