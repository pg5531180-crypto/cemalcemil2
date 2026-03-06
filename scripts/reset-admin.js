const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Resetting admin account...\n');

    // Hash the password
    const password = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    console.log(`Password: ${password}`);
    console.log(`Hashed: ${hashedPassword}`);
    console.log(`Hash length: ${hashedPassword.length} characters\n`);

    // Check if admin user exists
    const existingAdmin = await prisma.admin.findUnique({
      where: { username: 'admin' }
    });

    if (existingAdmin) {
      console.log('Updating existing admin account...');
      
      // Update existing admin
      const updated = await prisma.admin.update({
        where: { username: 'admin' },
        data: {
          password: hashedPassword,
          name: 'Administrator'
        }
      });
      
      console.log('✓ Admin account updated successfully!');
      console.log(`  Username: ${updated.username}`);
      console.log(`  Name: ${updated.name}`);
      console.log(`  New Password Hash: ${updated.password}`);
      
    } else {
      console.log('Creating new admin account...');
      
      // Create new admin
      const newAdmin = await prisma.admin.create({
        data: {
          username: 'admin',
          password: hashedPassword,
          name: 'Administrator'
        }
      });
      
      console.log('✓ Admin account created successfully!');
      console.log(`  ID: ${newAdmin.id}`);
      console.log(`  Username: ${newAdmin.username}`);
      console.log(`  Name: ${newAdmin.name}`);
      console.log(`  Password Hash: ${newAdmin.password}`);
    }

    // Verify the password works
    console.log('\nVerifying password...');
    const verifyAdmin = await prisma.admin.findUnique({
      where: { username: 'admin' }
    });
    
    const isValid = await bcrypt.compare('admin123', verifyAdmin.password);
    console.log(`Password "admin123" valid: ${isValid ? '✓ YES' : '✗ NO'}`);
    
    if (isValid) {
      console.log('\n✅ Admin account setup complete!');
      console.log('You can now login with:');
      console.log('  Username: admin');
      console.log('  Password: admin123');
    } else {
      console.log('\n❌ ERROR: Password verification failed!');
    }

  } catch (error) {
    console.error('Error resetting admin account:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
