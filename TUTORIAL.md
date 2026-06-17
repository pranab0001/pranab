# 🚀 Deploy Art Sales CRM to Vercel — Complete Tutorial

## Overview
This tutorial will take you from local code to a live production website in 15 minutes.

**What we'll do:**
1. Create a free database (Neon)
2. Push code to GitHub
3. Deploy to Vercel
4. Connect database
5. Run migrations & seed data
6. Verify everything works

**Cost:** $0 (free tiers)
**Time:** ~15 minutes

---

## Step 1: Create a Free Database (Neon)

### 1.1 Sign up at Neon

1. Go to https://neon.tech
2. Click "Sign Up" (use GitHub or email)
3. Verify your email

### 1.2 Create a Project

1. Click "New Project"
2. Name it: `art-sales-crm`
3. Select region: `US East (N. Virginia)` (closest to Vercel servers)
4. Click "Create Project"

### 1.3 Get Your Database URL

After creation, you'll see a connection string like:

```
postgresql://alex:password123@ep-cool-river-123456.us-east-1.aws.neon.tech/art_sales_crm?sslmode=require
```

**Copy this URL and save it somewhere safe** (we'll need it in Step 4).

> 💡 **Tip:** Neon gives you 500MB storage and 190 compute hours/month for free. That's enough for thousands of artworks and sales records.

---

## Step 2: Push Code to GitHub

### 2.1 Install Git (if not already installed)

**Mac:**
```bash
# Git is usually pre-installed. Check:
git --version

# If not installed:
brew install git
```

**Windows:**
```bash
# Download from https://git-scm.com/download/win
# Or use GitHub Desktop
```

**Linux:**
```bash
sudo apt-get install git
```

### 2.2 Create a GitHub Repository

1. Go to https://github.com/new
2. Repository name: `art-sales-crm`
3. Description: `Artist & Gallery CRM for tracking artworks, sales, and collectors`
4. Make it **Public** (or Private if you prefer)
5. **DO NOT** initialize with README (we already have one)
6. Click "Create repository"

### 2.3 Push Your Code

Open your terminal and run these commands:

```bash
# Navigate to your project folder
cd /mnt/agents/output/art-sales-crm

# Initialize git repository
git init

# Add all files to staging
git add .

# Commit with a message
git commit -m "Initial commit - Art Sales CRM v1.0"

# Connect to your GitHub repository
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/art-sales-crm.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**What this does:**
- `git init` — Creates a new git repository
- `git add .` — Stages all files for commit
- `git commit` — Saves a snapshot of your code
- `git remote add` — Connects your local repo to GitHub
- `git push` — Uploads your code to GitHub

> 🔍 **Verify:** Go to https://github.com/YOUR_USERNAME/art-sales-crm — you should see all your files.

---

## Step 3: Deploy to Vercel

### 3.1 Sign up at Vercel

1. Go to https://vercel.com/signup
2. Click "Continue with GitHub" (easiest method)
3. Authorize Vercel to access your GitHub repositories

### 3.2 Import Your Project

1. On Vercel dashboard, click **"Add New Project"**
2. Find your `art-sales-crm` repository and click **"Import"**
3. Vercel will auto-detect it's a Next.js project

### 3.3 Configure Build Settings

Vercel should auto-detect these settings. Verify:

| Setting | Value |
|---------|-------|
| Framework Preset | Next.js |
| Build Command | `prisma generate && next build` |
| Output Directory | `.next` |
| Install Command | `npm install` |

If any are wrong, click "Override" and fix them.

### 3.4 Add Environment Variables

Click **"Environment Variables"** and add:

```
Key: DATABASE_URL
Value: postgresql://alex:password123@ep-cool-river-123456.us-east-1.aws.neon.tech/art_sales_crm?sslmode=require
```

> ⚠️ **IMPORTANT:** Use the exact connection string from Step 1.3

Click **"Add"** then **"Deploy"**

### 3.5 Wait for Build

Vercel will:
1. Clone your repository
2. Install dependencies
3. Generate Prisma client
4. Build the Next.js app
5. Deploy to global CDN

This takes 2-3 minutes. You'll see a progress bar.

---

## Step 4: Run Database Migrations

Your website is live, but the database is empty. We need to create tables and seed data.

### 4.1 Install Vercel CLI

```bash
npm install -g vercel
```

### 4.2 Login to Vercel

```bash
vercel login
```

This opens a browser window. Click "Continue" to authorize.

### 4.3 Link Your Project

```bash
cd /mnt/agents/output/art-sales-crm
vercel link
```

Select your project when prompted.

### 4.4 Pull Environment Variables

```bash
vercel env pull .env.local
```

This downloads your DATABASE_URL to a local file.

### 4.5 Run Migrations

```bash
npx prisma migrate deploy
```

This creates all 17 database tables.

### 4.6 Seed Demo Data

```bash
npx prisma db seed
```

This adds 4 artworks, 40 print copies, 5 clients, 3 sales, 2 gifts, etc.

> 🎉 **Done!** Your database is now populated with demo data.

---

## Step 5: Verify Your Live Website

### 5.1 Open Your Website

Vercel will show you a URL like:

```
https://art-sales-crm-abc123.vercel.app
```

Click it or open in your browser.

### 5.2 Check These Pages

Navigate to each page and verify:

| Page | URL | What to Check |
|------|-----|---------------|
| Dashboard | `/dashboard` | Stats cards load, no errors |
| Artworks | `/artworks` | 4 demo artworks visible |
| Print Copies | `/copies` | Status badges show colors |
| Sales | `/sales` | 3 sales with payment status |
| Clients | `/clients` | 5 clients with totals |
| Reports | `/reports/monthly` | Charts render |

### 5.3 Test Adding Data

1. Go to `/artworks/new`
2. Fill the form:
   - Title: "Test Artwork"
   - Artwork Code: "TEST-001"
   - Artist: "Test Artist"
   - Edition Size: 10
   - Base Price: 25000
3. Click "Create Artwork & Generate Copies"
4. Verify it appears in `/artworks`

### 5.4 Test Excel Export

1. Go to `/artworks`
2. Click "Excel" button
3. Check that a `.xlsx` file downloads with correct data

---

## Step 6: Custom Domain (Optional)

### 6.1 Buy a Domain (or use free Vercel subdomain)

Your Vercel subdomain is free forever:
```
https://art-sales-crm-YOURNAME.vercel.app
```

For a custom domain:
1. Buy from Namecheap, GoDaddy, or Cloudflare
2. In Vercel: Project → Settings → Domains
3. Add your domain and follow DNS instructions

### 6.2 Add to Vercel

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Enter your domain: `crm.yourartgallery.com`
3. Vercel gives you DNS records to add at your domain registrar
4. Add the records and wait 5-10 minutes for propagation

---

## Step 7: Set Up Auto-Deploy (CI/CD)

Every time you push code to GitHub, Vercel auto-deploys.

### 7.1 Verify Auto-Deploy Works

1. Make a small change to your code:
```bash
cd /mnt/agents/output/art-sales-crm

# Edit a file (e.g., change the app name in dashboard)
echo "// Test change" >> src/app/dashboard/page.tsx

git add .
git commit -m "Test auto-deploy"
git push origin main
```

2. Go to Vercel Dashboard → Your Project → Deployments
3. You should see a new deployment starting automatically
4. Wait 2-3 minutes, then refresh your live site

> 🎉 **Auto-deploy is working!** Every `git push` now updates your live site.

---

## Step 8: Team Access (Optional)

### 8.1 Add Team Members

1. Vercel Dashboard → Your Project → Settings → Members
2. Enter email addresses of your team
3. Choose role: "Developer" or "Viewer"
4. They'll get an invite email

### 8.2 Environment Variables for Team

Team members need the same `.env.local`. Share securely:

```bash
# Generate a shareable env file
vercel env pull .env.local
```

Send `.env.local` via secure method (not email).

---

## 🎯 Production Checklist

- [ ] Database created (Neon/Supabase)
- [ ] Code pushed to GitHub
- [ ] Deployed to Vercel
- [ ] DATABASE_URL set in Vercel env vars
- [ ] Migrations run (`prisma migrate deploy`)
- [ ] Demo data seeded (`prisma db seed`)
- [ ] Website loads without errors
- [ ] Dashboard shows stats
- [ ] Artworks page shows cards
- [ ] Excel export works
- [ ] Auto-deploy tested with git push
- [ ] Custom domain configured (optional)
- [ ] Team members added (optional)

---

## 🆘 Troubleshooting

### Problem: "Build failed" in Vercel

**Solution:**
1. Check Vercel logs: Dashboard → Project → Deployments → Latest → Logs
2. Common issues:
   - Missing `DATABASE_URL` → Add environment variable
   - Prisma not generated → Build command should include `prisma generate`
   - TypeScript errors → Fix errors locally, push again

### Problem: "Database connection failed"

**Solution:**
1. Verify `DATABASE_URL` is correct
2. Check Neon dashboard → Connection string
3. Ensure `?sslmode=require` is at the end
4. Try running locally: `npm run dev` with same DATABASE_URL

### Problem: "Dashboard shows no data"

**Solution:**
1. Database might be empty
2. Run: `npx prisma db seed`
3. Check Neon dashboard → Tables → Should see data

### Problem: "Excel export doesn't work"

**Solution:**
1. Check browser console for errors
2. Ensure `xlsx` package is installed: `npm install xlsx`
3. Try different browser (Chrome recommended)

---

## 📞 Next Steps

| Feature | How to Add |
|---------|-----------|
| **Custom domain** | Vercel Settings → Domains |
| **Email notifications** | Add SendGrid/Resend API key |
| **User authentication** | Add Supabase Auth |
| **Image uploads** | Add Cloudinary/AWS S3 |
| **Backup database** | Neon auto-backups daily |
| **Analytics** | Enable Vercel Analytics (free) |

---

## 🎉 You're Live!

Your Art Sales CRM is now running on production with:
- ⚡ Global CDN (fast loading worldwide)
- 🔄 Auto-deploy on every code change
- 🗄️ Serverless database (scales automatically)
- 📊 All 15 CRM modules functional
- 💾 Excel/CSV export on every page
- 🖨️ PDF invoices & certificates
- 📈 Charts & reports

**Your URL:** `https://art-sales-crm-XXX.vercel.app`

**Share it with your team and start tracking your art business!**
