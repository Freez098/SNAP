const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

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

    // Check if user already exists
    const checkRes = await client.query('SELECT id FROM "User" WHERE email = $1', ['arwin@tester.com']);
    if (checkRes.rows.length > 0) {
      console.log("User arwin@tester.com already exists in database. Updating password to password123 and verifying...");
      const hashedPassword = await bcrypt.hash("password123", 12);
      await client.query(
        'UPDATE "User" SET password = $1, "isVerified" = true, "updatedAt" = NOW() WHERE email = $2',
        [hashedPassword, 'arwin@tester.com']
      );
      console.log("User updated successfully!");
    } else {
      console.log("User arwin@tester.com does not exist. Creating new user...");
      const hashedPassword = await bcrypt.hash("password123", 12);
      await client.query(
        'INSERT INTO "User" (name, email, password, nim, faculty, balance, "snapCoins", "isVerified", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())',
        ['Arwin Tester', 'arwin@tester.com', hashedPassword, '241110999', 'Fakultas Teknik', 100000, 100, true]
      );
      console.log("User created successfully!");
    }
    client.release();
  } catch (err) {
    console.error("Database operation failed:", err);
  } finally {
    await pool.end();
  }
}

run();
