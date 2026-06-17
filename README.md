# Art Sales CRM

A complete artist/gallery CRM for tracking artworks, print editions, sales, gifts, payments, and generating reports with Excel/CSV export.

## Features

- **Dashboard** — Real-time stats, recent sales, top collectors, follow-up leads
- **Artwork Inventory** — Card grid with copy counts, revenue, pending payments
- **Print Copy Tracker** — First-glance status badges (8 types), quick actions
- **Sales** — Full payment tracking (Paid/Unpaid/Partial), discounts
- **Gifts** — Track gifted inventory without counting as revenue
- **Clients/Collectors** — Purchase history, payment status, gifts received
- **Leads CRM** — Pipeline tracking, follow-up dates, activity history
- **Reservations** — Expiry alerts, convert to sale
- **Invoices** — PDF generation, status tracking
- **Certificates** — Authenticity certificates with PDF output
- **Monthly/Yearly Reports** — Charts (Recharts), KPI cards
- **Settings** — Business profile, currency, notifications
- **Excel/CSV Export** — Every module has export buttons
- **Full Database Backup** — JSON export of all data

## Tech Stack

- Next.js 14 App Router + TypeScript
- Prisma ORM + PostgreSQL
- Tailwind CSS + shadcn/ui components
- Recharts for charts
- xlsx for Excel export
- jspdf for PDF generation

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env and add your DATABASE_URL

# 3. Generate Prisma client and run migrations
npx prisma generate
npx prisma migrate dev --name init

# 4. Seed database with demo data
npx prisma db seed

# 5. Start development server
npm run dev

# 6. Open http://localhost:3000
```

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/art_sales_crm"
```

## Database Schema

17 tables: Users, Artworks, Editions, PrintCopies, Leads, LeadActivities, Clients, Sales, Payments, Gifts, Discounts, Reservations, Invoices, Certificates, MonthlyReports, YearlyReports

## Business Rules

1. Every transaction links to a specific print copy number
2. Sold copies cannot be resold
3. Gifted copies don't count as revenue
4. Reserved copies blocked from sale until cancelled
5. Discounts reduce final price but payment status remains visible
6. Unpaid/partial sales appear in pending payment reports

## Export Features

Every list page has **Excel (.xlsx)** and **CSV** export buttons. The Settings page has a **full database JSON backup** button.

## License

MIT


## 🚀 Deploy to Vercel (Production)

### Quick Deploy (3 steps)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel
```

### Full Production Setup

See [DEPLOY.md](DEPLOY.md) for detailed instructions including:
- Database setup (Neon/Supabase)
- Environment variables
- Custom domain
- CI/CD with GitHub Actions

### One-Click Setup Script

```bash
chmod +x setup.sh
./setup.sh
```

### Environment Variables Required

| Variable | Source | Required |
|----------|--------|----------|
| `DATABASE_URL` | Neon/Supabase/PlanetScale | Yes |
| `NEXT_PUBLIC_APP_URL` | Your Vercel URL | No |

### Database Options

- **[Neon](https://neon.tech)** (Recommended) — Serverless PostgreSQL, free tier
- **[Supabase](https://supabase.com)** — PostgreSQL + Auth, free tier
- **[PlanetScale](https://planetscale.com)** — MySQL-compatible, free tier

### Free Tier Limits

- **Vercel**: 100GB bandwidth, unlimited serverless functions
- **Neon**: 500MB storage, 190 compute hours/month
- **Total cost**: $0 for small-medium art businesses

