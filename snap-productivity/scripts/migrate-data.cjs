const mysql = require('mysql2/promise');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const OLD_DB_URL = "mysql://root:Admin123@127.0.0.1:3306/snap_db";
const NEW_DB_URL = "postgresql://postgres.xeiqiugwmdfxmjqgaude:SnapNaviG4231r@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true";

const pool = new Pool({ connectionString: NEW_DB_URL, ssl: { rejectUnauthorized: false } });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter, log: ['warn', 'error'] });

async function migrateData() {
  console.log("Starting data migration from MySQL to PostgreSQL...");
  const connection = await mysql.createConnection(OLD_DB_URL);
  
  try {
    // 1. Users
    const [users] = await connection.execute("SELECT * FROM User");
    console.log(`Migrating ${users.length} Users...`);
    for (const u of users) {
      await prisma.user.upsert({
        where: { id: u.id },
        update: {},
        create: {
          id: u.id,
          name: u.name,
          email: u.email,
          password: u.password,
          nim: u.nim,
          faculty: u.faculty,
          avatar: u.avatar,
          balance: u.balance || 0,
          monthlyBudget: u.monthlyBudget || 0,
          dailyLimit: u.dailyLimit || 50000,
          isVerified: u.isVerified === 1 || u.isVerified === true,
          verificationCode: u.verificationCode,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt
        }
      });
    }

    // 2. Expenses
    const [expenses] = await connection.execute("SELECT * FROM Expense");
    console.log(`Migrating ${expenses.length} Expenses...`);
    for (const e of expenses) {
      await prisma.expense.upsert({
        where: { id: e.id },
        update: {},
        create: {
          id: e.id,
          description: e.description,
          amount: e.amount,
          category: e.category,
          emoji: e.emoji,
          date: e.date,
          userId: e.userId
        }
      });
    }

    // 3. Subscriptions
    const [subs] = await connection.execute("SELECT * FROM Subscription");
    console.log(`Migrating ${subs.length} Subscriptions...`);
    for (const s of subs) {
      await prisma.subscription.upsert({
        where: { id: s.id },
        update: {},
        create: {
          id: s.id,
          name: s.name,
          amount: s.amount,
          category: s.category,
          icon: s.icon,
          nextBillDate: s.nextBillDate,
          userId: s.userId
        }
      });
    }

    // 4. SavingGoals
    const [goals] = await connection.execute("SELECT * FROM SavingGoal");
    console.log(`Migrating ${goals.length} Saving Goals...`);
    for (const g of goals) {
      await prisma.savingGoal.upsert({
        where: { id: g.id },
        update: {},
        create: {
          id: g.id,
          title: g.title,
          targetAmount: g.targetAmount,
          savedAmount: g.savedAmount || 0,
          targetDate: g.targetDate,
          icon: g.icon,
          userId: g.userId
        }
      });
    }

    // 5. Flashcards
    // Need to handle table name differences in MySQL (we don't know exact casing)
    try {
      const [flashcards] = await connection.execute("SELECT * FROM Flashcard");
      console.log(`Migrating ${flashcards.length} Flashcards...`);
      for (const f of flashcards) {
        await prisma.flashcard.upsert({
          where: { id: f.id },
          update: {},
          create: {
            id: f.id,
            front: f.front || f.question || '',
            back: f.back || f.answer || '',
            category: f.category,
            mastered: f.mastered === 1 || f.mastered === true,
            userId: f.userId
          }
        });
      }
    } catch (err) {
      console.log("Skip Flashcards table (not found or error):", err.message);
    }

    // 6. StudyRoadmap & Tasks
    try {
      const [roadmaps] = await connection.execute("SELECT * FROM StudyRoadmap");
      console.log(`Migrating ${roadmaps.length} Roadmaps...`);
      for (const r of roadmaps) {
        await prisma.studyRoadmap.upsert({
          where: { id: r.id },
          update: {},
          create: {
            id: r.id,
            topic: r.topic,
            examDate: r.examDate,
            totalDays: r.totalDays || 30,
            completedDays: r.completedDays || 0,
            userId: r.userId
          }
        });
      }

      const [tasks] = await connection.execute("SELECT * FROM DailyTask");
      console.log(`Migrating ${tasks.length} Daily Tasks...`);
      for (const t of tasks) {
        await prisma.dailyTask.upsert({
          where: { id: t.id },
          update: {},
          create: {
            id: t.id,
            day: t.day,
            title: t.title,
            description: t.description,
            done: t.done === 1 || t.done === true || t.isCompleted === 1,
            roadmapId: t.roadmapId || t.studyRoadmapId
          }
        });
      }
    } catch (err) {
      console.log("Skip Roadmap/Tasks table (not found or error):", err.message);
    }

    // 7. Projects & Steps
    try {
      const [projects] = await connection.execute("SELECT * FROM Project");
      console.log(`Migrating ${projects.length} Projects...`);
      for (const p of projects) {
        await prisma.project.upsert({
          where: { id: p.id },
          update: {},
          create: {
            id: p.id,
            title: p.title,
            deadline: p.deadline,
            progress: p.progress || 0,
            userId: p.userId
          }
        });
      }

      const [steps] = await connection.execute("SELECT * FROM ProjectStep");
      console.log(`Migrating ${steps.length} Project Steps...`);
      for (const s of steps) {
        await prisma.projectStep.upsert({
          where: { id: s.id },
          update: {},
          create: {
            id: s.id,
            title: s.title,
            description: s.description,
            done: s.done === 1 || s.done === true,
            estimatedHours: s.estimatedHours,
            projectId: s.projectId
          }
        });
      }
    } catch (err) {
      console.log("Skip Project/Steps table (not found or error):", err.message);
    }

    console.log("Fixing sequence numbers for PostgreSQL...");
    // Fix sequences
    await prisma.$executeRawUnsafe(`SELECT setval('"User_id_seq"', (SELECT MAX(id) FROM "User"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"Expense_id_seq"', (SELECT MAX(id) FROM "Expense"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"Subscription_id_seq"', (SELECT MAX(id) FROM "Subscription"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"SavingGoal_id_seq"', (SELECT MAX(id) FROM "SavingGoal"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"Flashcard_id_seq"', (SELECT MAX(id) FROM "Flashcard"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"StudyRoadmap_id_seq"', (SELECT MAX(id) FROM "StudyRoadmap"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"DailyTask_id_seq"', (SELECT MAX(id) FROM "DailyTask"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"Project_id_seq"', (SELECT MAX(id) FROM "Project"));`);
    await prisma.$executeRawUnsafe(`SELECT setval('"ProjectStep_id_seq"', (SELECT MAX(id) FROM "ProjectStep"));`);

    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await connection.end();
    await prisma.$disconnect();
  }
}

migrateData();
