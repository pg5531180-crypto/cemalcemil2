# 🚀 Quick Start - Deploy ke Vercel dalam 5 Menit

## 1️⃣ Setup Database (2 Menit)

Buka [neon.tech](https://neon.tech) → Create Project → **Copy Connection String**

```
postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require
```

---

## 2️⃣ Generate Admin Password (1 Menit)

```bash
node scripts/generate-hash.js passwordanda
```

Copy hash yang muncul!

---

## 3️⃣ Push ke GitHub (1 Menit)

```bash
git add .
git commit -m "Deploy to Vercel"
git push origin main
```

---

## 4️⃣ Deploy ke Vercel (1 Menit)

1. Buka [vercel.com](https://vercel.com) → Add Project
2. Import repository dari GitHub
3. Add Environment Variables:

```
DATABASE_URL = [paste dari Neon]
JWT_SECRET = random-string-panjang
ADMIN_USERNAME = admin
ADMIN_PASSWORD = [paste hash dari langkah 2]
```

4. Click **Deploy** ✅

---

## 5️⃣ Setup Database (Terminal Lokal)

```bash
# Set DATABASE_URL
export DATABASE_URL="postgresql://[URL-DARI-NEON]?sslmode=require"

# Push schema
npx prisma db push

# Seed data
npx prisma db seed
```

---

## ✅ Selesai!

Website live di: `https://[project].vercel.app`

Login admin: `/admin` → username: `admin`, password: `admin123`

---

## 📖 Panduan Lengkap

Lihat file:
- **DEPLOY-GUIDE.md** - Panduan detail langkah demi langkah
- **README-VERCEL.md** - Troubleshooting dan advanced setup
