/**
 * Script untuk mengenerate password hash untuk admin
 * Gunakan: node scripts/generate-hash.js [password]
 */

const bcrypt = require('bcryptjs');

const password = process.argv[2] || 'admin123';

const hash = bcrypt.hashSync(password, 10);

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║          PASSWORD HASH GENERATOR FOR VERCEL DEPLOY        ║');
console.log('╚════════════════════════════════════════════════════════════╝');
console.log('');
console.log('📝 Password asli:', password);
console.log('');
console.log('🔑 Hash untuk environment variable ADMIN_PASSWORD:');
console.log('');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(hash);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('');
console.log('✅ Copy hash ini ke Vercel Environment Variables → ADMIN_PASSWORD');
console.log('');
console.log('💡 Tips: Gunakan password yang kuat untuk production!');
console.log('   Minimal 8 karakter dengan kombinasi huruf, angka, dan simbol');
console.log('');
