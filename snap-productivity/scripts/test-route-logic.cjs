const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const DATABASE_URL = "postgresql://postgres.xeiqiugwmdfxmjqgaude:SnapNaviG4231r@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres";

function localMidnight(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function run() {
  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const userId = 15; // clean@example.com
    console.log("Fetching user...");
    const user = await prisma.user.findUnique({ where: { id: userId } });
    console.log("User:", user);

    let newStreak = user.studyStreak;
    let shouldUpdate = false;

    if (!user.lastStudyDate) {
      newStreak = 1;
      shouldUpdate = true;
      console.log("No last study date, setting streak to 1");
    } else {
      const todayMidnight = localMidnight(new Date());
      const lastMidnight = localMidnight(user.lastStudyDate);
      const diffTime = todayMidnight.getTime() - lastMidnight.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      console.log("diffDays:", diffDays);

      if (diffDays === 1) {
        newStreak = user.studyStreak + 1;
        shouldUpdate = true;
        console.log("Streak continues! new streak:", newStreak);
      } else if (diffDays > 1) {
        newStreak = 1;
        shouldUpdate = true;
        console.log("Streak broken, reset to 1");
      }
    }

    if (shouldUpdate) {
      console.log("Updating user streak in database...");
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          studyStreak: newStreak,
          lastStudyDate: new Date()
        }
      });
      console.log("Updated user:", updated);
    } else {
      console.log("No update required.");
    }
  } catch (err) {
    console.error("Error executing route logic:", err);
  } finally {
    await pool.end();
  }
}

run();
