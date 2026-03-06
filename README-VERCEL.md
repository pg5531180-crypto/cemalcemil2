# 🚀 Panduan Hosting CemalCemil ke Vercel

## ⚠️ Persiapan Penting Sebelum Deploy

### 1. Database yang Diperlukan untuk Production
Vercel TIDAK support SQLite untuk production. Anda perlu menggunakan database cloud:
- **Supabase (PostgreSQL)** - Recommended (Free tier tersedia)
- **Neon (PostgreSQL)** - Gratis dan cepat
- **PlanetScale (MySQL)** - Gratis tier
- **Railway (PostgreSQL)** - Gratis $5 credit

### 2. Pilihan Database yang Saya Rekomendasikan

#### Opsi 1: Neon (PostgreSQL) - Paling Mudah
1. Buka [neon.tech](https://neon.tech)
2. Sign up / Login
3. Buat project baru
4. Copy **Connection String** (format: `postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`)

#### Opsi 2: Supabase (PostgreSQL)
1. Buka [supabase.com](https://supabase.com)
2. Create new project
3. Settings → Database → Connection string
4. Copy **URI** format: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

---

## 📋 Langkah-Langkah Deploy ke Vercel

### Step 1: Push Code ke GitHub

```bash
# Di komputer lokal Anda
cd C:\cemalcemilfix

# Inisialisasi git (jika belum)
git init

# Add semua file
git add .

# Commit
git commit -m "Ready for Vercel deployment"

# Buat repository baru di GitHub.com, lalu:
git remote add origin https://github.com/[USERNAME-ANDA]/cemalcemil.git
git branch -M main
git push -u origin main
```

### Step 2: Setup Database

**Jika menggunakan Neon:**
1. Login ke [neon.tech](https://neon.tech)
2. Buat project baru → Dapatkan connection string
3. Contoh connection string:
   ```
   postgresql://cemalcemil_owner:abc123@ep-xyz.region.aws.neon.tech/cemalcemil?sslmode=require
   ```

**Jika menggunakan Supabase:**
1. Login ke [supabase.com](https://supabase.com)
2. Create project → Dapatkan connection string
3. Contoh connection string:
   ```
   postgresql://postgres.xxxx:password@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```

### Step 3: Update Prisma Schema untuk Production

**PENTING:** Ubah database provider di `prisma/schema.prisma`:

```prisma
// GANTI INI
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// JADI INI
datasource db {
  provider = "postgresql"  // Ganti ke postgresql
  url      = env("DATABASE_URL")
}
```

**Catatan:** Jangan push file `.env` ke GitHub!

### Step 4: Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com)
2. Login dengan GitHub
3. Klik **"Add New..."** → **"Project"**
4. Import repository `cemalcemil` dari GitHub
5. Configure Project:

   **Environment Variables:**
   ```
   DATABASE_URL = [connection string dari Neon/Supabase]
   JWT_SECRET = [random string panjang, misal: rahasia-super-secret-12345]
   ADMIN_USERNAME = admin
   ADMIN_PASSWORD = [password yang di-hash dengan bcrypt]
   ```

6. **CRITICAL - Generate Password Hash:**

   Di terminal lokal, jalankan:
   ```bash
   node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('password-anda', 10));"
   ```

   Copy hasil hash-nya ke `ADMIN_PASSWORD`

7. Klik **"Deploy"**

### Step 5: Setup Database di Production

Setelah deploy selesai:

1. Buka project di Vercel
2. Klik **"Settings"** → **"Environment Variables"**
3. Copy `DATABASE_URL` dari environment variables

4. Di terminal lokal Anda:
   ```bash
   # Set DATABASE_URL sementara untuk migrasi
   export DATABASE_URL="postgresql://[USER]:[PASS]@[HOST]/[DB]?sslmode=require"

   # Push schema ke database cloud
   npx prisma db push

   # Atau gunakan migration
   npx prisma migrate deploy
   ```

5. Setup initial data:
   - Buat admin account (bisa lewat API atau seed script)
   - Setup payment settings awal (QRIS, bank accounts)

---

## 🔄 Setup Initial Data di Production

### Buat Admin Account dan Payment Settings

Buat file `prisma/seed.ts`:

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  // Create payment settings
  await prisma.paymentSettings.upsert({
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
    },
  });

  console.log('✅ Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Jalankan seed:
```bash
DATABASE_URL="postgresql://[URL-DATABASE]" npx prisma db seed
```

---

## 📝 File yang Perlu Diubah untuk Production

### 1. `prisma/schema.prisma`
Ganti `provider = "sqlite"` menjadi `provider = "postgresql"`

### 2. `.gitignore` (Pastikan file ini tercommit)
```gitignore
node_modules
.next
.env*
*.log
dev.log
server.log
prisma/*.db
prisma/*.db-journal
upload/
```

### 3. `.env.example` (Buat file ini untuk referensi)
```env
# Database URL (PostgreSQL untuk production)
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# JWT Secret (Ganti dengan random string yang panjang)
JWT_SECRET="rahasia-super-secret-ubah-ini-di-production"

# Admin Credentials
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="$2a$10$xyz..." (hash dari bcrypt)
```

---

## ⚠️ Perubahan yang Diperlukan untuk SQLite → PostgreSQL

### Tipe Data yang Berbeda:

| SQLite | PostgreSQL |
|--------|-----------|
| `Int` | `Int` (compatible) |
| `String` | `String` (compatible) |
| `Boolean` | `Boolean` (compatible) |
| `DateTime` | `DateTime` (compatible) |

**Schema Prisma kita sudah kompatibel dengan PostgreSQL**, jadi hanya perlu ubah `provider` di `datasource db`.

---

## 🚨 Masalah yang Mungkin Terjadi & Solusinya

### Masalah 1: "Connection refused" atau "Database not found"

**Solusi:**
- Pastikan DATABASE_URL benar
- Untuk Neon/Supabase, pastikan `?sslmode=require` ada di URL

### Masalah 2: "Prisma Client not generated"

**Solusi:**
- Pastikan `buildCommand` di `vercel.json` includes `prisma generate`
- Di Vercel dashboard, pastikan environment variables sudah diset SEBELUM build

### Masalah 3: Login admin gagal di production

**Solusi:**
- Hash password dengan bcrypt di local
- Use hash result di environment variable `ADMIN_PASSWORD`
- Pastikan JWT_SECRET sama di local dan production

### Masalah 4: Gambar tidak muncul

**Solusi:**
- Vercel tidak menyimpan file upload persistent
- Gunakan Vercel Blob, Cloudinary, atau AWS S3 untuk upload gambar
- Atau use external image hosting (imgbb, cloudinary, dll)

### Masalah 5: Database reset setiap deploy

**Solusi:**
- Jangan gunakan SQLite di production
- Gunakan PostgreSQL/MySQL cloud (Neon, Supabase, PlanetScale)

---

## 🔧 Tambahan: Menggunakan Vercel Blob untuk Upload Gambar

### Setup Vercel Blob

1. Install Vercel Blob SDK:
   ```bash
   npm install @vercel/blob
   ```

2. Di Vercel dashboard, add **Vercel Blob** store
3. Add environment variable: `BLOB_READ_WRITE_TOKEN`

4. Update API upload untuk menggunakan Blob:
   ```typescript
   import { put } from '@vercel/blob';

   export async function POST(request: Request) {
     const formData = await request.formData();
     const file = formData.get('file') as File;

     const blob = await put(file.name, file, {
       access: 'public',
     });

     return Response.json({ url: blob.url });
   }
   ```

---

## ✅ Checklist Sebelum Deploy

- [ ] Push code ke GitHub
- [ ] Setup database cloud (Neon/Supabase)
- [ ] Ubah `prisma/schema.prisma` → `provider = "postgresql"`
- [ ] Buat `.gitignore` dan exclude `.env`, `*.db`, `upload/`
- [ ] Deploy ke Vercel dengan environment variables
- [ ] Run `prisma db push` ke database cloud
- [ ] Seed initial data (admin, payment settings)
- [ ] Test login admin
- [ ] Test upload gambar (atau gunakan external hosting)
- [ ] Test order flow
- [ ] Test WhatsApp notifications

---

## 📞 Bantuan Tambahan

### Resource Links:
- **Vercel Docs:** https://vercel.com/docs
- **Prisma with Vercel:** https://www.prisma.io/docs/guides/deployment/deploying-to-vercel
- **Neon Docs:** https://neon.tech/docs
- **Supabase Docs:** https://supabase.com/docs

### Quick Commands:

```bash
# Local development dengan database cloud
DATABASE_URL="postgresql://[URL]" bun run dev

# Push schema changes
DATABASE_URL="postgresql://[URL]" npx prisma db push

# Generate Prisma Client
npx prisma generate

# Reset database (HATI-HATI di production!)
npx prisma migrate reset
```

---

## 🎉 Setelah Deploy Sukses

1. Website Anda akan live di: `https://cemalcemil.vercel.app` (atau custom domain)
2. Login ke admin: `/admin`
3. Upload QRIS di payment settings
4. Tambah produk
5. Test order flow

**Selamat! Website CemalCemil Anda sudah online! 🎊**
