# 🚀 Panduan Deploy CemalCemil ke Railway

## 📋 Apa itu Railway?

Railway adalah platform cloud hosting yang:
- ✅ Mudah digunakan (GUI-based)
- ✅ Support PostgreSQL (built-in)
- ✅ Free tier tersedia ($5 credit untuk bulan pertama)
- ✅ Auto deploy dari GitHub
- ✅ Support custom domain

---

## 🎯 Keuntungan Deploy ke Railway:

1. **Database sudah include** - Tidak perlu setup database terpisah
2. **Mudah** - Hanya perlu connect GitHub dan deploy
3. **Environment variables** - Mudah di-setup
4. **Auto-restart** - Jika server crash, auto restart
5. **Logs** - Mudah monitor error

---

## 📝 Langkah-Langkah Deploy ke Railway

### Langkah 1: Buat Account Railway

1. Buka [railway.app](https://railway.app)
2. Klik **"Login"** atau **"Sign Up"**
3. Login dengan GitHub (rekomendasi) atau email
4. Railway akan memberikan **$5 free credit** untuk trial

---

### Langkah 2: Buat Project Baru

1. Setelah login, klik **"New Project"** atau tombol **+**
2. Pilih **"Deploy from GitHub repo"**
3. Railway akan meminta akses ke GitHub Anda
4. Authorize Railway untuk mengakses repository Anda
5. Pilih repository `cemalcemil` dari daftar
6. Klik **"Add Variables"** untuk setup environment variables

---

### Langkah 3: Setup Environment Variables

PENTING! Tambahkan environment variables berikut:

| Name | Value | Description |
|------|-------|-------------|
| `DATABASE_URL` | (akan diisi otomatis oleh Railway) | PostgreSQL connection string |
| `JWT_SECRET` | `cemal-cemil-secret-key-2024-xyz-12345` | Ganti dengan random string panjang |
| `ADMIN_USERNAME` | `admin` | Username admin |
| `ADMIN_PASSWORD` | `$2a$10$...` | Hash password dari bcrypt |

#### Cara Generate Hash Password:

Di terminal lokal (folder project):
```bash
node scripts/generate-hash.js passwordanda
```

Copy hash yang muncul dan paste ke `ADMIN_PASSWORD`.

**Contoh Environment Variables:**
```
JWT_SECRET = cemal-cemil-super-secret-key-2024-change-in-production
ADMIN_USERNAME = admin
ADMIN_PASSWORD = $2a$10$X7zX7zX7zX7zX7zX7zX7zO7zX7zX7zX7zX7zX7zX7zX7zX7zX7
```

**CATATAN:** `DATABASE_URL` akan diisi otomatis oleh Railway setelah kita setup database di Langkah 4.

---

### Langkah 4: Tambah Database PostgreSQL

1. Di halaman project Railway, klik **"New Service"** atau tombol **+**
2. Pilih **"Database"**
3. Pilih **"PostgreSQL"**
4. Klik **"Add PostgreSQL"**

Railway akan otomatis:
- Buat database PostgreSQL baru
- Generate connection string
- Set environment variable `DATABASE_URL`

5. Setelah database terbuat, klik database service tersebut
6. Copy **Connection String** dari tab **"Variables"**
7. Kembali ke service aplikasi Anda, pastikan `DATABASE_URL` sudah terisi

---

### Langkah 5: Update Prisma Schema untuk Production

Karena Railway menggunakan PostgreSQL (bukan SQLite), kita perlu update schema:

1. Buka file `prisma/schema.prisma`
2. Cari bagian `datasource db`
3. Ubah dari:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
   Menjadi:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

4. Commit dan push perubahan:
   ```bash
   git add prisma/schema.prisma
   git commit -m "Update Prisma schema for PostgreSQL"
   git push origin main
   ```

Railway akan otomatis redeploy setelah Anda push.

---

### Langkah 6: Setup Build Command

1. Di Railway, klik service aplikasi Anda
2. Klik tab **"Settings"**
3. Scroll ke **"Build & Deploy Settings"**
4. Set:
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npm start`

5. Klik **"Save Changes"**

Railway akan otomatis rebuild dan redeploy.

---

### Langkah 7: Run Database Migration

Setelah deploy sukses, kita perlu membuat tabel di database:

#### Opsi A: Menggunakan Railway Console (Recommended)

1. Di Railway, klik service **PostgreSQL** Anda
2. Klik tab **"Console"**
3. Pilih **"New Console"**
4. Jalankan perintah:

   Untuk menjalankan Prisma commands, kita perlu menggunakan Railway CLI:

   **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

   **Login ke Railway:**
   ```bash
   railway login
   ```

   **Run Prisma Push:**
   ```bash
   railway variables
   # Copy DATABASE_URL
   railway run npx prisma db push
   railway run npx prisma db seed
   ```

#### Opsi B: Menggunakan Local Terminal dengan Railway Database

1. Di Railway, klik service PostgreSQL
2. Copy **Connection String** dari tab **"Variables"**
3. Di terminal lokal:
   ```bash
   # Set DATABASE_URL
   export DATABASE_URL="postgresql://[USER]:[PASS]@[HOST]:[PORT]/[DATABASE]?sslmode=require"

   # Push schema
   npx prisma db push

   # Seed data
   npx prisma db seed
   ```

**CATATAN:** Seed script akan membuat admin user dengan:
- Username: `admin`
- Password: `admin123`

---

### Langkah 8: Cek Deployment

1. Kembali ke service aplikasi di Railway
2. Tunggu sampai status berubah menjadi **"Running"** (biasanya 2-5 menit)
3. Klik tab **"Metrics"** untuk melihat apakah aplikasi berjalan
4. Klik tab **"Logs"** untuk melihat log aplikasi

Jika ada error, cek logs untuk troubleshooting.

---

### Langkah 9: Akses Website

1. Di Railway, klik service aplikasi Anda
2. Di bagian atas, Anda akan melihat **domain URL**, contoh:
   ```
   https://cemalcemil-production.up.railway.app
   ```
3. Klik URL tersebut untuk mengakses website
4. Login ke admin di:
   ```
   https://cemalcemil-production.up.railway.app/admin
   ```
   - Username: `admin`
   - Password: `admin123`

---

## 🎨 Setup Custom Domain (Opsional)

1. Di Railway, klik service aplikasi Anda
2. Klik tab **"Settings"**
3. Scroll ke **"Domains"**
4. Klik **"Add Domain"**
5. Masukkan domain Anda, misal: `cemalcemil.com`
6. Railway akan memberikan DNS records yang perlu Anda setup

**Contoh DNS Records:**
```
Type: CNAME
Name: @
Value: cemalcemil-production.up.railway.app

Type: CNAME
Name: www
Value: cemalcemil-production.up.railway.app
```

7. Update DNS di provider domain Anda (GoDaddy, Namecheap, dll)
8. Tunggu 24-48 jam untuk propagasi DNS

---

## 🔧 Konfigurasi Tambahan

### 1. Setup Health Check

Di Railway service → Settings → Build & Deploy Settings:

```
Healthcheck Path: /api/health
Healthcheck Timeout: 300
```

Buat API endpoint `/api/health`:

```typescript
// src/app/api/health/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ status: 'ok', timestamp: new Date().toISOString() });
}
```

### 2. Setup Auto-Scale (Paid Plan)

Untuk high traffic, Anda bisa setup auto-scaling:
1. Settings → Scaling
2. Set **Min Instances** dan **Max Instances**
3. Railway akan otomatis scale berdasarkan traffic

### 3. Setup Environment Variables untuk Production

Pastikan environment variables sudah benar:

```env
DATABASE_URL = (auto from Railway)
JWT_SECRET = random-string-panjang-unik
ADMIN_USERNAME = admin
ADMIN_PASSWORD = hash-password-dari-bcrypt
```

---

## 📊 Monitoring & Logs

### Melihat Logs

1. Klik service aplikasi di Railway
2. Klik tab **"Logs"**
3. Anda bisa filter logs berdasarkan:
   - Time range
   - Service (app, database)
   - Log level (info, warn, error)

### Metrics

1. Klik tab **"Metrics"**
2. Anda bisa melihat:
   - CPU usage
   - Memory usage
   - Network I/O
   - Disk usage
   - Response time

---

## ⚠️ Masalah Umum & Solusi

### ❌ Masalah 1: "Database connection failed"

**Solusi:**
- Pastikan `DATABASE_URL` sudah terisi dengan benar
- Cek apakah database service sudah berjalan
- Pastikan ada `?sslmode=require` di akhir connection string

### ❌ Masalah 2: "Prisma Client not generated"

**Solusi:**
- Pastikan build command includes `npx prisma generate`
- Build command: `npm install && npx prisma generate && npm run build`
- Re-deploy dari Railway dashboard

### ❌ Masalah 3: "Admin login failed"

**Solusi:**
- Pastikan `ADMIN_PASSWORD` menggunakan hash dari bcrypt
- Generate hash baru: `node scripts/generate-hash.js passwordanda`
- Update environment variable di Railway
- Re-deploy

### ❌ Masalah 4: "Build failed"

**Solusi:**
- Cek logs di tab **"Logs"**
- Pastikan semua dependencies ada di `package.json`
- Pastikan `package.json` valid (no syntax errors)
- Pastikan `prisma/schema.prisma` valid untuk PostgreSQL

### ❌ Masalah 5: "App crash after deploy"

**Solusi:**
- Cek logs untuk error message
- Pastikan database sudah di-setup (`prisma db push`)
- Pastikan seed data sudah dijalankan (`prisma db seed`)
- Cek apakah environment variables sudah benar

### ❌ Masalah 6: "Images not loading"

**Solusi:**
- Railway tidak menyimpan file persistent
- Gunakan URL gambar eksternal (imgbb, cloudinary)
- Atau setup Railway Volumes (paid feature)
- Atau gunakan Cloudinary R2 / AWS S3

---

## 💾 Backup Database

### Export Database

Di terminal lokal:
```bash
# Install railway CLI
npm install -g @railway/cli

# Login
railway login

# Export database
railway run pg_dump > backup-$(date +%Y%m%d).sql
```

### Import Database

```bash
# Import database
cat backup-20240305.sql | railway run psql
```

---

## 🔄 Update Application

### Auto Deploy dari GitHub

Railway akan otomatis redeploy setiap kali Anda push ke GitHub main branch:

```bash
git add .
git commit -m "Update application"
git push origin main
```

### Manual Redeploy

1. Di Railway dashboard, klik service aplikasi
2. Klik **"Redeploy"** di pojok kanan atas
3. Pilih **"Redeploy latest commit"**

---

## 💰 Biaya Railway

### Free Tier
- **$5 free credit** untuk bulan pertama
- Setelah itu, **pay-as-you-go**:
  - App: $0.000274/minute (~$0.40/hour)
  - PostgreSQL: $0.000226/minute (~$0.33/hour)

### Estimasi Biaya Bulanan

**Usage Light (hobby project):**
- App: 24 jam × 30 hari × $0.40 = ~$288/bulan
- Database: 24 jam × 30 hari × $0.33 = ~$237/bulan
- **Total: ~$525/bulan**

**Usage Medium (auto-sleep):**
- App: 8 jam × 30 hari × $0.40 = ~$96/bulan
- Database: 24 jam × 30 hari × $0.33 = ~$237/bulan
- **Total: ~$333/bulan**

**Tips untuk hemat:**
- Matikan app saat tidak dipakai (hanya database yang jalan)
- Gunakan Railway's auto-sleep (jika tersedia)
- Scale down saat traffic rendah

---

## 📝 Checklist Sebelum Deploy

- [ ] Buat account di [railway.app](https://railway.app)
- [ ] Connect GitHub repository
- [ ] Tambah PostgreSQL database service
- [ ] Setup environment variables (JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD)
- [ ] Update `prisma/schema.prisma` → `provider = "postgresql"`
- [ ] Setup build command: `npm install && npx prisma generate && npm run build`
- [ ] Deploy dan tunggu sampai running
- [ ] Run `prisma db push` ke database
- [ ] Run `prisma db seed` untuk buat admin awal
- [ ] Test login ke /admin
- [ ] Upload QRIS dan test order flow

---

## 🎉 Setelah Deploy Sukses!

Website Anda sudah online di Railway! 🎊

**URL:** `https://[project-name]-production.up.railway.app`
**Admin:** `https://[project-name]-production.up.railway.app/admin`

### Langkah Berikutnya:

1. **Login ke Admin**
   - Username: `admin`
   - Password: `admin123`

2. **Setup Payment**
   - Upload QRIS image (gunakan URL eksternal)
   - Update nomor rekening bank

3. **Tambah Produk**
   - Add produk dengan gambar dari URL eksternal
   - Set harga dan stok

4. **Test Order Flow**
   - Buat order sebagai customer
   - Cek apakah muncul di admin
   - Update status dan test WhatsApp notification

5. **Monitoring**
   - Cek logs di Railway dashboard
   - Monitor metrics (CPU, memory, usage)

---

## 📞 Resources & Dokumentasi

- **Railway Docs:** https://docs.railway.app
- **Railway Pricing:** https://railway.app/pricing
- **Prisma with Railway:** https://www.prisma.io/docs/guides/deployment/deploying-to-railway
- **Next.js on Railway:** https://docs.railway.app/guides/deploy-nextjs

---

## 🔥 Tips Pro untuk Railway

### 1. Gunakan Railway CLI untuk Manajemen

```bash
# Install CLI
npm install -g @railway/cli

# Login
railway login

# List projects
railway projects

# List services
railway services

# View logs
railway logs

# Open variables
railway variables

# Run command di remote
railway run npx prisma db push
```

### 2. Setup Multiple Environments

- **Production:** `cemalcemil-production`
- **Staging:** `cemalcemil-staging`
- **Development:** `cemalcemil-dev`

Setiap environment punya database dan environment variables sendiri.

### 3. Use Railway Volumes untuk File Storage (Paid)

Untuk menyimpan file upload secara persistent:
1. Settings → Volumes → Add Volume
2. Mount volume ke `/app/uploads`
3. Update API upload untuk save ke volume

### 4. Setup cron jobs untuk maintenance

```javascript
// railway.toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm start"
healthcheckPath = "/api/health"
healthcheckTimeout = 300
restartPolicyType = "on-failure"
```

---

## 🆚 Railway vs Vercel

| Fitur | Railway | Vercel |
|-------|---------|--------|
| Database | Built-in (PostgreSQL, MySQL, Redis) | Perlu setup sendiri (Neon, Supabase) |
| Ease of Use | ⭐⭐⭐⭐⭐ GUI-based | ⭐⭐⭐⭐ Git-based |
| Pricing | Pay-as-you-go | Free tier available |
| Build Time | Sedikit lebih lambat | Sangat cepat |
| Logs | Real-time, detail | Real-time, clean |
| Custom Domain | Mudah | Mudah |
| File Storage | Volumes (paid) | Tidak support |

**Rekomendasi:**
- Gunakan **Railway** jika: butuh database built-in, mudah setup
- Gunakan **Vercel** jika: mau free tier, build time cepat

---

**Selamat deploy ke Railway! 🚀**

Jika ada masalah, cek tab **Logs** di Railway dashboard untuk troubleshooting!
