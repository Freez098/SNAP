import { create } from "zustand";

let timerInterval = null;

export const useFocusStore = create((set, get) => ({
  modeType: "MANUAL", // "MANUAL" | "TASK_BOUND"
  taskName: "",
  duration: 25 * 60,
  timeLeft: 25 * 60,
  elapsed: 0,
  distractionCount: 0,
  sessionCoins: 0,
  snapCoins: 0,
  state: "IDLE", // IDLE | IN_PROGRESS | DISTRACTED | COMPLETED_FOCUS | BREAK_TIME
  companion: null,
  aiLoading: false,
  showFloatingWidget: false,
  history: [],
  pendingTasks: [],
  selectedTaskId: null,
  selectedTaskType: null,
  soundName: "None", // "None" | "Lofi Beats" | "Synthwave Deep Focus" | "Rain & Nature"
  soundPlaying: false,

  // Setters
  setModeType: (modeType) => set({ modeType }),
  setTaskName: (taskName) => set({ taskName }),
  setSelectedTask: (taskId, taskType, taskTitle) => set({
    selectedTaskId: taskId,
    selectedTaskType: taskType,
    taskName: taskTitle
  }),
  setDuration: (duration) => set((state) => ({ 
    duration, 
    timeLeft: state.state === "IDLE" ? duration : state.timeLeft 
  })),
  toggleFloatingWidget: () => set((state) => ({ showFloatingWidget: !state.showFloatingWidget })),
  setFloatingWidgetOpen: (open) => set({ showFloatingWidget: open }),
  setSoundName: (soundName) => set({ soundName }),
  setSoundPlaying: (soundPlaying) => set({ soundPlaying }),

  // Fetch Initial Data
  fetchInitialData: async () => {
    try {
      const res = await fetch("/api/focus/complete");
      if (res.ok) {
        const data = await res.json();
        set({
          snapCoins: data.snapCoins || 0,
          history: data.sessions || [],
          pendingTasks: data.pendingTasks || [],
        });
      }
    } catch (e) {
      console.error(e);
    }
  },

  // AI Companion Call
  callCompanion: async (sessionState, modelId) => {
    set({ aiLoading: true });
    const { modeType, taskName, elapsed, distractionCount } = get();
    try {
      const res = await fetch("/api/focus/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          focus_mode_type: modeType,
          current_task: taskName.trim() || "General Focus Session",
          session_state: sessionState,
          elapsed_time: formatTime(elapsed),
          distraction_count: distractionCount,
          modelId,
        }),
      });
      const data = await res.json();
      if (data.ai_companion) {
        set({ companion: data });
      }
      if (data.economy_rewards?.coins_credited !== 0) {
        set((state) => ({ sessionCoins: state.sessionCoins + (data.economy_rewards.coins_credited || 0) }));
      }
      return data;
    } catch (e) {
      console.error(e);
    } finally {
      set({ aiLoading: false });
    }
  },

  // Start Session
  startSession: async (modelId) => {
    const { duration } = get();
    set({
      timeLeft: duration,
      elapsed: 0,
      distractionCount: 0,
      sessionCoins: 0,
      companion: null,
      state: "IN_PROGRESS",
    });

    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      get().tick(modelId);
    }, 1000);

    await get().callCompanion("START_FOCUS", modelId);
  },

  // Tick
  tick: async (modelId) => {
    const { timeLeft, state, duration, distractionCount } = get();
    if (state !== "IN_PROGRESS" && state !== "BREAK_TIME") return;

    if (timeLeft <= 1) {
      set({ timeLeft: 0 });
      if (state === "BREAK_TIME") {
        get().stopSession();
      } else {
        get().completeSession(modelId);
      }
      return;
    }

    set((state) => ({
      timeLeft: state.timeLeft - 1,
      elapsed: state.elapsed + 1,
    }));
  },

  // Pause / Resume
  pauseSession: (modelId) => {
    const { state } = get();
    if (state === "IN_PROGRESS") {
      set({ state: "DISTRACTED" });
      get().incrementDistraction(modelId);
    } else if (state === "DISTRACTED") {
      set({ state: "IN_PROGRESS" });
    }
  },

  // Increment Distraction
  incrementDistraction: async (modelId) => {
    set((state) => ({ distractionCount: state.distractionCount + 1 }));
    await get().callCompanion("DISTRACTED", modelId);
  },

  // Stop / Reset
  stopSession: () => {
    if (timerInterval) clearInterval(timerInterval);
    const { duration } = get();
    set({
      state: "IDLE",
      timeLeft: duration,
      elapsed: 0,
      companion: null,
      sessionCoins: 0,
      selectedTaskId: null,
      selectedTaskType: null,
      soundPlaying: false,
    });
  },

  // Complete Session
  completeSession: async (modelId) => {
    if (timerInterval) clearInterval(timerInterval);
    set({ state: "COMPLETED_FOCUS" });
    
    const { duration, distractionCount, modeType, taskName, selectedTaskId, selectedTaskType } = get();
    const data = await get().callCompanion("COMPLETED_FOCUS", modelId);
    const earned = data?.economy_rewards?.coins_credited || 0;

    try {
      const res = await fetch("/api/focus/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coinsEarned: earned,
          modeType,
          taskName: taskName.trim() || "General Focus Session",
          durationSeconds: duration,
          distractionCount,
          associatedTaskId: selectedTaskId,
          associatedTaskType: selectedTaskType,
        }),
      });
      const saved = await res.json();
      if (saved.snapCoins !== undefined) {
        set({ snapCoins: saved.snapCoins });
      }
      if (saved.session) {
        set((state) => ({
          history: [saved.session, ...state.history].slice(0, 10),
        }));
      }
      // Refresh pending tasks after completing one
      get().fetchInitialData();
    } catch (e) {
      console.error(e);
    }
  },

  // Start Break
  startBreak: async (modelId) => {
    if (timerInterval) clearInterval(timerInterval);
    const breakDuration = 5 * 60;
    set({
      state: "BREAK_TIME",
      timeLeft: breakDuration,
      duration: breakDuration,
      elapsed: 0,
    });

    timerInterval = setInterval(() => {
      get().tick(modelId);
    }, 1000);

    await get().callCompanion("BREAK_TIME", modelId);
  },
}));

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}
