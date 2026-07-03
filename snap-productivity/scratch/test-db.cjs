const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function testCombinations() {
  const configs = [
    { name: 'Password dari .env', config: process.env.DATABASE_URL },
    { name: 'Tanpa Password', config: 'mysql://root@localhost:3306/snap_db' },
    { name: 'Password "root"', config: 'mysql://root:root@localhost:3306/snap_db' },
    { name: 'Password "admin"', config: 'mysql://root:admin@localhost:3306/snap_db' }
  ];

  console.log('--- TESTING KOMBINASI KONEKSI ---');
  
  for (const item of configs) {
    try {
      console.log(`Mencoba: ${item.name}...`);
      const connection = await mysql.createConnection(item.config);
      console.log(`✅ BERHASIL MENGGUNAKAN: ${item.name}`);
      console.log(`SARAN: Gunakan URL ini -> ${item.config}`);
      await connection.end();
      return; // Berhenti jika sudah ketemu yang berhasil
    } catch (error) {
      console.log(`❌ Gagal (${error.code})`);
    }
  }
  
  console.log('\nSEMUA KOMBINASI GAGAL.');
  console.log('Mohon cek MySQL Workbench Anda dan cari tahu password root yang benar.');
}

testCombinations();
