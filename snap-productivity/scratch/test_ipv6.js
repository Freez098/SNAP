import mysql from 'mysql2/promise';

async function testIPv6() {
  console.log('Testing IPv6 [::1]...');
  try {
    const connection = await mysql.createConnection({
      host: '::1',
      user: 'root',
      password: ''
    });
    console.log('✅ SUCCESS on IPv6 with no password');
    await connection.end();
  } catch (error) {
    console.log(`❌ FAILED on IPv6 with no password: ${error.message}`);
  }

  try {
    const connection = await mysql.createConnection({
      host: '::1',
      user: 'root',
      password: 'Admin123'
    });
    console.log('✅ SUCCESS on IPv6 with Admin123');
    await connection.end();
  } catch (error) {
    console.log(`❌ FAILED on IPv6 with Admin123: ${error.message}`);
  }
}

testIPv6();
