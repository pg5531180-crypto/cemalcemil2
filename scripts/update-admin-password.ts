import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function updateAdminPassword() {
  const username = 'admin';
  const newPassword = 'admin123'; // Change this to your desired password

  try {
    // Hash the password
    const hashedPassword = await hash(newPassword, 10);

    // Update or create admin
    const admin = await prisma.admin.upsert({
      where: { username },
      update: { password: hashedPassword },
      create: {
        username,
        password: hashedPassword,
        name: 'Administrator',
      },
    });

    console.log('✅ Admin password updated/created successfully!');
    console.log('📋 Admin Details:');
    console.log(`   Username: ${admin.username}`);
    console.log(`   Name: ${admin.name}`);
    console.log(`   Password: ${newPassword} (hashed and stored securely)`);
    
    console.log('\n🔐 Security Note:');
    console.log('   - Password is hashed using bcrypt (10 rounds)');
    console.log('   - Change this password in production!');
    console.log('   - Use a strong password (min 12 characters, mix of letters, numbers, symbols)');
  } catch (error) {
    console.error('❌ Error updating admin password:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdminPassword();
