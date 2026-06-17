# Deploy Art Sales CRM to Vercel

## Prerequisites

- [Vercel Account](https://vercel.com/signup) (free)
- [GitHub Account](https://github.com/signup) (free)
- [Neon Database](https://neon.tech/) (free tier available) OR [Supabase](https://supabase.com/) (free tier)

## Step 1: Setup Database (Neon - Recommended)

1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project
3. Copy the connection string (it looks like:
   `postgresql://user:password@ep-xxx.us-east-1.aws.neon.tech/art_sales_crm?sslmode=require`)
4. Save this for Step 4

## Step 2: Push to GitHub

```bash
# Navigate to project
cd /mnt/agents/output/art-sales-crm

# Initialize git
git init
git add .
git commit -m "Initial commit - Art Sales CRM"

# Create GitHub repo (via web or gh CLI)
# Then push:
git remote add origin https://github.com/YOUR_USERNAME/art-sales-crm.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

### Option A: Vercel Dashboard (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Vercel auto-detects Next.js

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? [Y/n] → Y
# - Link to existing project? [y/N] → N (first time)
# - Project name? → art-sales-crm
# - Directory? → ./ (current)
```

## Step 4: Configure Environment Variables

In Vercel Dashboard → Your Project → Settings → Environment Variables:

```
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-1.aws.neon.tech/art_sales_crm?sslmode=require
```

Add any other variables from `.env.production`

## Step 5: Database Migration

After first deploy, run migrations:

```bash
# Using Vercel CLI
vercel env pull .env.local

# Run migration locally with production DB
npx prisma migrate deploy

# Or seed data
npx prisma db seed
```

## Step 6: Verify Deployment

1. Visit your deployed URL (e.g., `https://art-sales-crm.vercel.app`)
2. Check `/dashboard` loads correctly
3. Test adding a new artwork via `/artworks/new`
4. Verify Excel export works

## Troubleshooting

### Build Errors
- Ensure `prisma generate` runs before build (already in vercel.json)
- Check that all imports use `@/` alias correctly

### Database Connection
- Neon requires `sslmode=require` in connection string
- Ensure DATABASE_URL is set in Vercel environment variables

### Static Export Issues
- If using `output: 'export'`, API routes won't work
- For full functionality, keep serverless mode (default)

## Production Checklist

- [ ] Database migrated and seeded
- [ ] Environment variables configured
- [ ] Custom domain (optional)
- [ ] Vercel Analytics enabled
- [ ] Speed Insights enabled
- [ ] Auto-deploy on git push configured

## Cost

- **Vercel**: Free tier (hobby) - 100GB bandwidth, serverless functions
- **Neon**: Free tier - 500MB storage, 190 compute hours
- **Total**: $0 for small-medium art businesses

## Next Steps After Deploy

1. Add custom domain in Vercel settings
2. Enable Vercel Analytics
3. Set up email notifications (SendGrid/Resend)
4. Add team members to Vercel project
