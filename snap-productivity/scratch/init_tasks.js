import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function init() {
  const url = process.env.DATABASE_URL;
  const connection = await mysql.createConnection(url);

  console.log("Creating RoadmapTask table...");
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS RoadmapTask (
      id INT AUTO_INCREMENT PRIMARY KEY,
      roadmapId INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      day INT DEFAULT 1,
      isCompleted TINYINT(1) DEFAULT 0,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (roadmapId) REFERENCES StudyRoadmap(id) ON DELETE CASCADE
    )
  `);

  console.log("RoadmapTask table ready!");
  await connection.end();
}

init().catch(console.error);
