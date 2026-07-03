const { Pool } = require('pg');

const DATABASE_URL = "postgresql://postgres.xeiqiugwmdfxmjqgaude:SnapNaviG4231r@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres";

async function run() {
  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log("Connecting to database...");
    const client = await pool.connect();
    console.log("Connected successfully!");

    const sql = `
      ALTER TABLE "User" 
      ADD COLUMN IF NOT EXISTS "studyStreak" INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS "lastStudyDate" TIMESTAMP WITH TIME ZONE;
    `;
    console.log("Executing SQL to add columns...");
    await client.query(sql);
    console.log("SQL executed successfully!");

    // Verify
    const verifySql = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'User' AND column_name IN ('studyStreak', 'lastStudyDate');
    `;
    const res = await client.query(verifySql);
    console.log("Columns in 'User' table:");
    console.log(res.rows);
    client.release();
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await pool.end();
  }
}

run();
