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

    const res = await client.query('SELECT id, name, email, "studyStreak", "lastStudyDate" FROM "User" WHERE email = \'clean@example.com\'');
    console.log("User record:");
    console.log(res.rows[0]);
    client.release();
  } catch (err) {
    console.error("Query failed:", err);
  } finally {
    await pool.end();
  }
}

run();
