const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Checking admin accounts in database...\n');

    // Check if admin table exists and count records
    const adminCount = await prisma.admin.count();
    console.log(`Total admin accounts: ${adminCount}\n`);

    // Get all admin accounts
    const admins = await prisma.admin.findMany();
    
    if (admins.length === 0) {
      console.log('No admin accounts found in database.');
    } else {
      console.log('Existing admin accounts:');
      console.log('=========================');
      
      for (const admin of admins) {
        console.log(`ID: ${admin.id}`);
        console.log(`Username: ${admin.username}`);
        console.log(`Name: ${admin.name}`);
        console.log(`Password Hash: ${admin.password}`);
        console.log(`Hash Length: ${admin.password.length} characters`);
        
        // Test if password is a bcrypt hash
        if (admin.password.startsWith('$2a$') || admin.password.startsWith('$2b$')) {
          console.log('✓ Password is bcrypt hashed');
          
          // Test verification with "admin123"
          const isValid = await bcrypt.compare('admin123', admin.password);
          console.log(`Password "admin123" valid: ${isValid ? '✓ YES' : '✗ NO'}`);
        } else {
          console.log('✗ Password is NOT bcrypt hashed!');
          console.log('  Hash pattern should start with $2a$ or $2b$');
        }
        console.log('-------------------------\n');
      }
    }
    
  } catch (error) {
    console.error('Error checking admin accounts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
