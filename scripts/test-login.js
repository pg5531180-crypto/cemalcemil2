const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function testLogin() {
  try {
    console.log('Testing login process...\n');

    const testUsername = 'admin';
    const testPassword = 'admin123';

    console.log('Step 1: Find admin in database');
    const admin = await prisma.admin.findUnique({
      where: { username: testUsername }
    });

    if (!admin) {
      console.log('✗ ERROR: Admin not found in database');
      return;
    }
    console.log(`✓ Found admin: ${admin.username}`);
    console.log(`  Password hash: ${admin.password}\n`);

    console.log('Step 2: Verify password with bcrypt.compare()');
    const isValidPassword = await bcrypt.compare(testPassword, admin.password);
    console.log(`Password "${testPassword}" valid: ${isValidPassword ? '✓ YES' : '✗ NO'}\n`);

    console.log('Step 3: Test wrong password');
    const isWrongPassword = await bcrypt.compare('wrongpassword', admin.password);
    console.log(`Password "wrongpassword" valid: ${isWrongPassword ? '✗ SHOULD BE NO' : '✓ CORRECTLY REJECTED'}\n`);

    if (isValidPassword && !isWrongPassword) {
      console.log('✅ Login test PASSED!');
      console.log('The login API should work correctly with:');
      console.log('  Username: admin');
      console.log('  Password: admin123');
    } else {
      console.log('❌ Login test FAILED!');
    }

  } catch (error) {
    console.error('Error during login test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogin();
