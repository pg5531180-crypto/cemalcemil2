# 🚀 Quick Start - Deploy ke Railway dalam 5 Menit

## 1️⃣ Buat Account Railway (1 Menit)

Buka [railway.app](https://railway.app) → **Login with GitHub**

---

## 2️⃣ Deploy dari GitHub (2 Menit)

1. Klik **"New Project"** → **"Deploy from GitHub repo"**
2. Pilih repository `cemalcemil`
3. Klik **"Add Variables"**

---

## 3️⃣ Setup Environment Variables (1 Menit)

Tambahkan 3 variables:

```
JWT_SECRET = cemal-cemil-secret-2024-xyz-12345
ADMIN_USERNAME = admin
ADMIN_PASSWORD = [hash password dari step 4]
```

**Generate password hash:**
```bash
node scripts/generate-hash.js admin123
```

Copy hash-nya dan paste ke `ADMIN_PASSWORD`!

---

## 4️⃣ Tambah Database (1 Menit)

1. Di project Railway, klik **"New Service"**
2. Pilih **"Database"** → **"PostgreSQL"**
3. Railway akan otomatis set `DATABASE_URL`

---

## 5️⃣ Setup Build & Deploy

Di Settings → Build & Deploy Settings:

```
Build Command: npm install && npx prisma generate && npm run build
Start Command: npm start
```

---

## 6️⃣ Update Schema untuk PostgreSQL

Edit `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"  // Ubah dari "sqlite"
  url      = env("DATABASE_URL")
}
```

Commit & push:
```bash
git add prisma/schema.prisma
git commit -m "Use PostgreSQL for Railway"
git push origin main
```

---

## 7️⃣ Run Database Migration

Install Railway CLI:
```bash
npm install -g @railway/cli
railway login
```

Run migration:
```bash
railway run npx prisma db push
railway run npx prisma db seed
```

---

## ✅ Selesai!

Website live di: `https://[project]-production.up.railway.app`

Login admin: `/admin` → username: `admin`, password: `admin123`

---

## 📖 Panduan Lengkap

Lihat file **DEPLOY-RAILWAY.md** untuk:
- Troubleshooting
- Setup custom domain
- Backup & restore database
- Monitoring & logs
- Biaya dan pricing

---

## 🔧 Useful Commands

```bash
# View logs
railway logs

# View variables
railway variables

# Redeploy
railway up

# Open in browser
railway open
```

---

## ⚠️ Ingat!

- Railway akan otomatis redeploy setiap push ke GitHub
- Database sudah include (tidak perlu setup sendiri)
- Gunakan URL gambar eksternal untuk upload
- Cek tab **Logs** di Railway dashboard jika ada error

---

**Selamat deploy ke Railway! 🚀**
