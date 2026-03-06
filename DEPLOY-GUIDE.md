# 🚀 Cara Deploy CemalCemil ke Vercel

## Langkah 1: Siapkan Database (Wajib!)

Vercel tidak support SQLite untuk production. Anda wajib pakai database cloud:

### 🌟 Rekomendasi: Neon (PostgreSQL) - GRATIS

1. Buka [neon.tech](https://neon.tech) → Sign up / Login
2. Klik **"Create a project"**
3. Beri nama project: `cemalcemil`
4. Pilih region terdekat (Singapore recommended)
5. Klik **"Create project"**
6. **Copy Connection String** yang muncul, contoh:
   ```
   postgresql://cemalcemil_owner:abc123xyz@ep-xyz.aws.ap-southeast-1.neon.tech/neondb?sslmode=require
   ```

> Simpan connection string ini, nanti akan dipakai di Vercel!

---

## Langkah 2: Generate Password Hash untuk Admin

Di terminal lokal (folder project Anda):

```bash
# Install bcryptjs jika belum
npm install bcryptjs

# Generate password hash
node scripts/generate-hash.js passwordanda
```

**Contoh output:**
```
🔑 Hash untuk environment variable ADMIN_PASSWORD:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
$2a$10$X7zX7zX7zX7zX7zX7zX7zO7zX7zX7zX7zX7zX7zX7zX7zX7zX7
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Copy hash ini!**

---

## Langkah 3: Push ke GitHub

```bash
# Di folder project lokal Anda
cd C:\cemalcemilfix

# Init git jika belum
git init

# Add semua file
git add .

# Commit
git commit -m "Ready for Vercel deployment"

# Buat repository baru di GitHub.com, lalu:
git remote add origin https://github.com/USERNAME-ANDA/cemalcemil.git
git branch -M main
git push -u origin main
```

---

## Langkah 4: Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com)
2. **Login dengan GitHub** (rekomendasi)
3. Klik **"Add New..."** → **"Project"**
4. Pilih repository `cemalcemil` dari GitHub
5. Configure Project:

### Environment Variables (PENTING!)

Klik **"Environment Variables"** lalu tambahkan:

| Name | Value |
|------|-------|
| `DATABASE_URL` | Paste connection string dari Neon (Langkah 1) |
| `JWT_SECRET` | Buat random string panjang, contoh: `cemal-cemil-secret-key-2024-xyz-12345` |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | Paste hash password dari Langkah 2 |

**Contoh:**
```
DATABASE_URL = postgresql://cemalcemil_owner:abc123@ep-xyz.neon.tech/neondb?sslmode=require
JWT_SECRET = cemal-cemil-super-secret-key-2024-change-this-in-production
ADMIN_USERNAME = admin
ADMIN_PASSWORD = $2a$10$X7zX7zX7zX7zX7zX7zX7zO7zX7zX7zX7zX7zX7zX7zX7zX7zX7
```

6. Klik **"Deploy"** → Tunggu beberapa menit

---

## Langkah 5: Setup Database di Production

Setelah deploy selesai:

1. Buka project di Vercel
2. Klik **"Settings"** → **"Environment Variables"**
3. Copy `DATABASE_URL`

4. Di terminal lokal Anda:
   ```bash
   # Set DATABASE_URL sementara
   # Windows PowerShell:
   $env:DATABASE_URL = "postgresql://[USER]:[PASS]@[HOST]/[DB]?sslmode=require"
   
   # Windows CMD:
   set DATABASE_URL=postgresql://[USER]:[PASS]@[HOST]/[DB]?sslmode=require
   
   # Linux/Mac:
   export DATABASE_URL="postgresql://[USER]:[PASS]@[HOST]/[DB]?sslmode=require"

   # Push schema ke database cloud
   npx prisma db push
   ```

5. Seed initial data:
   ```bash
   npx prisma db seed
   ```

---

## Langkah 6: Setup Setelah Deploy

1. Buka website Anda: `https://cemalcemil.vercel.app` (atau domain yang diberikan Vercel)
2. Login ke admin: `/admin`
   - Username: `admin`
   - Password: `admin123` (password yang Anda set di script seed)
3. Di Payment Settings:
   - Upload QRIS image
   - Update nomor rekening bank
4. Tambah produk
5. Test order flow

---

## ⚠️ Masalah Umum & Solusi

### ❌ "Database connection failed"
**Solusi:**
- Pastikan `DATABASE_URL` benar
- Untuk Neon/Supabase, pastikan ada `?sslmode=require` di akhir URL

### ❌ "Admin login failed"
**Solusi:**
- Pastikan `ADMIN_PASSWORD` menggunakan hash dari bcrypt
- Generate hash baru: `node scripts/generate-hash.js passwordanda`

### ❌ Gambar tidak muncul
**Solusi:**
- Vercel tidak menyimpan file upload persistent
- Gunakan URL gambar eksternal (imgbb, cloudinary, dll)
- Atau setup Vercel Blob (lihat README-VERCEL.md)

### ❌ "Prisma Client not generated"
**Solusi:**
- Pastikan `prisma generate` dijalankan sebelum build
- Re-deploy di Vercel (Redeploy → Redeploy)

---

## 📝 Checklist Sebelum Deploy

- [ ] Buat account di [neon.tech](https://neon.tech) dan dapatkan connection string
- [ ] Generate password hash untuk admin
- [ ] Push code ke GitHub
- [ ] Deploy ke Vercel dengan 4 environment variables
- [ ] Run `prisma db push` ke database cloud
- [ ] Run `prisma db seed` untuk buat admin awal
- [ ] Login ke admin dan upload QRIS
- [ ] Test website dengan membuat order

---

## 🎉 Selesai!

Website CemalCemil Anda sudah online! 🎊

**URL:** `https://[project-name].vercel.app`
**Admin:** `https://[project-name].vercel.app/admin`

---

## 💡 Tips Tambahan

### Custom Domain
1. Di Vercel dashboard → **Settings** → **Domains**
2. Add your domain (misal: `cemalcemil.com`)
3. Update DNS sesuai instruksi Vercel

### Auto-Deploy
Setiap kali Anda push ke GitHub main branch, Vercel akan otomatis redeploy!

### Environment Variables untuk Development
Buat file `.env` di lokal untuk development:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="development-secret"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="$2a$10$..." (hash password)
```

---

## 📞 Butuh Bantuan?

- **Vercel Docs:** https://vercel.com/docs
- **Neon Docs:** https://neon.tech/docs
- **Prisma Docs:** https://www.prisma.io/docs

**Selamat deploy! 🚀**
