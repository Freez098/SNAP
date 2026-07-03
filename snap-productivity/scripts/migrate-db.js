import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  await client.connect();
  console.log('Connected to database.');

  try {
    // 1. Check if snapCoins column exists in "User" table
    const colCheck = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'User' AND column_name = 'snapCoins';
    `);

    if (colCheck.rows.length === 0) {
      console.log('Adding "snapCoins" column to "User" table...');
      await client.query('ALTER TABLE "User" ADD COLUMN "snapCoins" INTEGER DEFAULT 0 NOT NULL;');
      console.log('"snapCoins" column added successfully.');
    } else {
      console.log('"snapCoins" column already exists.');
    }

    // 2. Check if "FocusSession" table exists
    const tableCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_name = 'FocusSession';
    `);

    if (tableCheck.rows.length === 0) {
      console.log('Creating "FocusSession" table...');
      await client.query(`
        CREATE TABLE "FocusSession" (
          "id" SERIAL PRIMARY KEY,
          "modeType" TEXT NOT NULL,
          "taskName" TEXT NOT NULL,
          "durationSeconds" INTEGER NOT NULL,
          "distractionCount" INTEGER DEFAULT 0 NOT NULL,
          "coinsEarned" INTEGER DEFAULT 0 NOT NULL,
          "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "userId" INTEGER NOT NULL,
          FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE
        );
      `);
      console.log('"FocusSession" table created successfully.');
    } else {
      console.log('"FocusSession" table already exists.');
    }

  } catch (err) {
    console.error('Error executing DDL:', err);
  } finally {
    await client.end();
  }
}

run();
