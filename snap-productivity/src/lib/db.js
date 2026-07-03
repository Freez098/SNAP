import prisma from "./prisma";

// ────────────────────────────────────────────────
// PRISMA WRAPPER FOR BACKWARD COMPATIBILITY
// ────────────────────────────────────────────────
// The application code expects certain model names that differ slightly from the Prisma schema.
// We provide aliases here to keep the rest of the application code untouched.

const db = {
  user: prisma.user,
  expense: prisma.expense,
  roadmap: prisma.studyRoadmap,
  roadmapTask: {
    findMany: prisma.dailyTask.findMany,
    create: prisma.dailyTask.create,
    update: async ({ where, data }) => {
      // Handle the 'done' vs 'isCompleted' mapping from the old raw SQL
      const doneValue = data.done !== undefined ? data.done : data.isCompleted;
      return prisma.dailyTask.update({
        where,
        data: { done: doneValue }
      });
    },
    deleteMany: prisma.dailyTask.deleteMany,
  },
  flashcard: {
    findMany: async ({ where = {} } = {}) => {
      // Map front/back to question/answer for backward compatibility
      const rows = await prisma.flashcard.findMany({ where });
      return rows.map(r => ({
        id: r.id,
        question: r.front,
        answer: r.back,
        category: r.category,
        mastered: r.mastered,
        userId: r.userId
      }));
    },
    create: async ({ data }) => {
      return prisma.flashcard.create({
        data: {
          front: data.question,
          back: data.answer,
          category: data.category || "General",
          userId: data.userId
        }
      });
    },
    delete: prisma.flashcard.delete,
  },
  subscription: prisma.subscription,
  savingGoal: prisma.savingGoal,
  project: prisma.project,
  projectStep: prisma.projectStep,
  chatConversation: prisma.chatConversation,
  chatMessage: prisma.chatMessage,
  audioNote: prisma.audioNote,
  focusSession: prisma.focusSession,
  dailySchedule: prisma.dailySchedule,
  scheduleItem: prisma.scheduleItem,
  studyRoadmap: prisma.studyRoadmap,
  $transaction: prisma.$transaction.bind(prisma),
};

export default db;
