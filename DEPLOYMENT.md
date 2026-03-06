# 🚀 Panduan Deploy CemalCemil ke Vercel

## Persiapan Sebelum Deploy

### 1. Siapkan Repository Git

Jika belum ada repository Git:

```bash
git init
git add .
git commit -m "Initial commit - CemalCemil e-commerce platform"
```

Push ke GitHub/GitLab/Bitbucket:

```bash
# Jika menggunakan GitHub
git branch -M main
git remote add origin https://github.com/username/cemalcemil.git
git push -u origin main
```

### 2. Hubungkan GitHub ke Vercel

1. Buka [vercel.com](https://vercel.com)
2. Login dengan akun GitHub
3. Klik "Add New Project"
4. Import repository `cemalcemil` dari GitHub
5. Vercel akan otomatis mendeteksi Next.js project

### 3. Konfigurasi Build

Di Vercel dashboard:

**Build & Development Settings:**
- **Framework Preset**: Next.js
- **Build Command**: `bun run build` atau `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `bun install` atau `npm install`

**Environment Variables:**

Tambahkan environment variables ini di Vercel:

```
NEXTAUTH_SECRET=generate-random-secret-key-use-openssl-rand-base64-32
DATABASE_URL=postgresql://user:password@host:port/database
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### 4. Database untuk Production

**PENTING**: SQLite tidak bisa digunakan di Vercel production. Pilih salah satu opsi:

#### Opsi 1: Vercel Postgres (Rekomendasi & Gratis)

1. Di Vercel dashboard, buka project
2. Masuk ke tab "Storage"
3. Klik "Create Database" → "Postgres"
4. Setelah database dibuat, Vercel akan otomatis menambahkan `DATABASE_URL` ke environment variables
5. Copy `.env.example` file dan tambahkan ke git

Buat file `.env.example`:
```bash
NEXTAUTH_SECRET=
DATABASE_URL=
NEXT_PUBLIC_APP_URL=
```

Update `prisma/schema.prisma` untuk production:
```prisma
// Di bagian atas file, ganti atau tambahkan:
datasource db {
  provider = "postgresql"  // Ganti dari sqlite ke postgresql untuk production
  url      = env("DATABASE_URL")
}
```

#### Opsi 2: Neon (PostgreSQL gratis)

1. Daftar di [neon.tech](https://neon.tech)
2. Buat database baru
3. Copy connection string
4. Paste ke Vercel environment variables sebagai `DATABASE_URL`

#### Opsi 3: Supabase (PostgreSQL gratis)

1. Daftar di [supabase.com](https://supabase.com)
2. Buat project baru
3. Masuk ke Settings → Database
4. Copy connection string
5. Paste ke Vercel environment variables sebagai `DATABASE_URL`

### 5. Migrate Database ke Production

Setelah deploy pertama kali:

**Jika menggunakan Vercel Postgres:**
```bash
# Install Vercel CLI
npm i -g vercel

# Login ke Vercel
vercel login

# Set environment variables lokal
vercel env pull .env

# Generate Prisma Client
bunx prisma generate

# Push schema ke production database
bunx prisma db push

# Atau gunakan migration
bunx prisma migrate deploy
```

**Jika database lain (Neon/Supabase):**
```bash
# Set DATABASE_URL di .env.local
DATABASE_URL="postgresql://user:password@host:port/database"

# Generate Prisma Client
bunx prisma generate

# Push schema ke database
bunx prisma db push
```

### 6. Setup Admin User (Sekali Saja)

Setelah database production ready, buat admin user:

**Opsi 1: Buat script setup**
```bash
# Buat file setup-admin.ts
```

Atau buat API endpoint untuk create admin pertama kali:

**Opsi 2: Gunakan Prisma Studio**
```bash
bunx prisma studio
```
Lalu buka `http://localhost:5555` dan tambah admin user dengan:
- email: `admin@cemalcemil.com`
- password: hash password (gunakan bcrypt)

**Opsi 3: Buat API endpoint sementara**

Buat file `src/app/api/setup-admin/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await db.user.upsert({
    where: { email: 'admin@cemalcemil.com' },
    update: {},
    create: {
      email: 'admin@cemalcemil.com',
      name: 'Admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  
  return NextResponse.json({ success: true, admin });
}
```

Akses `https://your-app.vercel.app/api/setup-admin` sekali saja, lalu hapus file ini.

### 7. Setup Payment Settings

Upload QRIS dan set bank accounts melalui:
- Admin dashboard → Payment Settings
- Atau buat langsung di database via Prisma Studio

### 8. Domain Custom (Opsional)

1. Di Vercel dashboard → Settings → Domains
2. Tambahkan domain (misal: `cemalcemil.com`)
3. Ikuti instruksi DNS

**Setting DNS:**
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### 9. Optimasi untuk Production

#### A. Aktifkan Edge Network
- Di Vercel → Settings → Edge Network
- Enable "Edge Config" jika diperlukan

#### B. Image Optimization
Next.js sudah otomatis optimasi gambar dengan `next/image`

#### C. Analytics
- Aktifkan Vercel Analytics untuk tracking performance

### 10. Deployment Process

Setiap push ke GitHub akan otomatis trigger deploy:

```bash
git add .
git commit -m "Update features"
git push
```

Vercel akan:
1. Pull code dari GitHub
2. Install dependencies
3. Run build
4. Deploy ke production

### 11. Monitoring & Logs

- **Deployment Logs**: Vercel dashboard → Deployments
- **Function Logs**: Vercel dashboard → Functions
- **Real-time Logs**: Vercel CLI
  ```bash
  vercel logs
  ```

### 12. File Uploads di Production

**CATATAN PENTING**: Saat ini file uploads (QRIS, product images) disimpan lokal. Di Vercel:

**Masalah**: File uploads akan hilang setelah setiap deploy karena Vercel menggunakan serverless functions.

**Solusi**: Gunakan cloud storage service:

#### Opsi 1: Vercel Blob (Rekomendasi)
```bash
npm install @vercel/blob
```

Update upload logic untuk menggunakan Vercel Blob.

#### Opsi 2: Cloudinary
```bash
npm install cloudinary
```

#### Opsi 3: AWS S3
```bash
npm install @aws-sdk/client-s3
```

### 13. Checklist Production

Sebelum go-live:

- [ ] Database production sudah disetup (PostgreSQL/MySQL)
- [ ] Environment variables sudah dikonfigurasi
- [ ] Admin user sudah dibuat
- [ ] Payment settings sudah diisi (QRIS, bank accounts)
- [ ] File uploads menggunakan cloud storage
- [ ] Test semua fitur: order, payment, admin, notifications
- [ ] Custom domain sudah di-setting (opsional)
- [ ] SSL certificate aktif (otomatis dari Vercel)
- [ ] Error monitoring (opsional: Sentry)

### 14. Troubleshooting

**Build Error:**
```bash
# Clear cache
rm -rf .next node_modules
bun install
bun run build
```

**Database Connection Error:**
- Pastikan `DATABASE_URL` di environment variables Vercel sudah benar
- Cek IP whitelist di database provider

**Environment Variables Not Working:**
- Deploy ulang setelah menambah environment variables baru
- Use `vercel env pull` untuk sync lokal

**Upload File Error:**
- Gunakan cloud storage (lihat poin 12)
- Jangan simpan file lokal di Vercel

### 15. Backup & Recovery

**Database Backup:**
- Vercel Postgres: Auto backup tiap hari
- Neon: Auto backup di free tier
- Supabase: Auto backup di pro tier

**Manual Backup:**
```bash
# Export database
bunx prisma db pull

# Simpan schema
cp prisma/schema.prisma backup/
```

---

## Quick Start Summary

```bash
# 1. Push ke GitHub
git add .
git commit -m "Production ready"
git push origin main

# 2. Connect ke Vercel (di browser)
# - vercel.com → Add New Project
# - Import dari GitHub
# - Configure build & env vars

# 3. Setup database
vercel env pull .env
bunx prisma generate
bunx prisma db push

# 4. Create admin user
# - Via API endpoint atau Prisma Studio

# 5. Done! 🎉
```

---

## Support

- Vercel Docs: https://vercel.com/docs
- Next.js Deployment: https://nextjs.org/docs/deployment
- Prisma Deployment: https://www.prisma.io/docs/guides/deployment
