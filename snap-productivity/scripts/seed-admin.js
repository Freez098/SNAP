import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'arwin@tester.com';
  const password = 'password123';
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      isVerified: true, // Set langsung ke true agar tidak perlu verifikasi email
    },
    create: {
      name: 'Arwin Admin',
      email: email,
      password: hashedPassword,
      isVerified: true, // Set langsung ke true agar tidak perlu verifikasi email
    }
  });

  console.log('\n=============================================');
  console.log('✅ Akun Admin Berhasil Ditambahkan/Diperbarui');
  console.log('Email      :', user.email);
  console.log('Password   : password123');
  console.log('isVerified :', user.isVerified);
  console.log('=============================================\n');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
