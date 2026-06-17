# 🚀 QUICK DEPLOY - 3 COMMANDS

## You need 2 things first (takes 2 minutes):

### 1. Database URL from Neon
- Go to https://neon.tech
- Sign up with Google/GitHub
- Create project
- Copy the connection string (looks like: postgresql://...)

### 2. Vercel Account
- Go to https://vercel.com/signup
- Sign up with GitHub

---

## Then run these 3 commands in your terminal:

```bash
cd /mnt/agents/output/art-sales-crm

# Command 1: Save your database URL
echo "DATABASE_URL=postgresql://your-neon-url-here?sslmode=require" > .env.local

# Command 2: Setup database
npx prisma generate && npx prisma migrate deploy && npx prisma db seed

# Command 3: Deploy
vercel --prod
```

---

## That's it. Your site is live.

Vercel will give you a URL like:
```
https://art-sales-crm-yourname.vercel.app
```

---

## If you don't have Vercel CLI installed:

```bash
npm install -g vercel
vercel login
```

Then run the 3 commands above.

---

## Common Issues:

**"vercel: command not found"**
→ Run: npm install -g vercel

**"Database connection failed"**
→ Check your DATABASE_URL has ?sslmode=require at the end

**"Build failed"**
→ Make sure .env.local exists with DATABASE_URL

---

## After Deploy:

1. Go to https://vercel.com/dashboard
2. Click your project
3. Go to Settings → Environment Variables
4. Add DATABASE_URL (same as .env.local)
5. Click Redeploy

Done.
