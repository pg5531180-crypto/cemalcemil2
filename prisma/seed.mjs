/**
 * Seed script for Railway deployment (CommonJS version)
 * Usage: node prisma/seed.mjs
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create or update admin user
  const hashedPassword = bcrypt.hashSync('admin123', 10);

  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {
      password: hashedPassword,
    },
    create: {
      username: 'admin',
      password: hashedPassword,
      name: 'Admin CemalCemil',
    },
  });

  console.log('✅ Admin user created/updated:', admin.username);

  // Create or update payment settings
  const paymentSettings = await prisma.paymentSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      qrisEnabled: true,
      bankTransferEnabled: true,
      codEnabled: true,
      codMinOrderAmount: 50000,
      codDpPercent: 30,
      codDpMinAmount: 15000,
      bankAccounts: {
        BCA: {
          accountNumber: '1234567890',
          accountName: 'CemalCemil Official',
        },
        BRI: {
          accountNumber: '0987654321',
          accountName: 'CemalCemil Official',
        },
      },
    },
  });

  console.log('✅ Payment settings created/updated');

  console.log('');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║              SEED COMPLETED SUCCESSFULLY!                  ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('📋 Login Information:');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  console.log('');
  console.log('⚠️  IMPORTANT: Change admin password after first login!');
  console.log('');
  console.log('📝 Next Steps:');
  console.log('   1. Login to /admin');
  console.log('   2. Upload QRIS image');
  console.log('   3. Update bank account details');
  console.log('   4. Add your products');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
