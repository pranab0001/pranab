#!/bin/bash

# ============================================================
# ART SALES CRM - ONE-CLICK DEPLOY TO VERCEL
# ============================================================
# This script automates the entire deployment process.
# Just run: ./deploy.sh
# ============================================================

set -e  # Exit on any error

echo ""
echo "🎨 ART SALES CRM - AUTOMATIC DEPLOYMENT"
echo "========================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "${RED}❌ Error: package.json not found${NC}"
    echo "Please run this script from the art-sales-crm directory"
    exit 1
fi

# Step 1: Check prerequisites
echo "${BLUE}Step 1: Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo "${RED}❌ Node.js not installed${NC}"
    echo "Install from: https://nodejs.org (v20+)"
    exit 1
fi

if ! command -v git &> /dev/null; then
    echo "${RED}❌ Git not installed${NC}"
    echo "Install from: https://git-scm.com"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "${RED}❌ Node.js version too old (need v18+)${NC}"
    exit 1
fi

echo "${GREEN}✓ Node.js $(node -v)${NC}"
echo "${GREEN}✓ Git $(git --version)${NC}"

# Step 2: Install dependencies
echo ""
echo "${BLUE}Step 2: Installing dependencies...${NC}"
npm install --silent
echo "${GREEN}✓ Dependencies installed${NC}"

# Step 3: Check for Vercel CLI
echo ""
echo "${BLUE}Step 3: Checking Vercel CLI...${NC}"

if ! command -v vercel &> /dev/null; then
    echo "${YELLOW}⚠ Vercel CLI not found. Installing...${NC}"
    npm install -g vercel
fi

echo "${GREEN}✓ Vercel CLI ready${NC}"

# Step 4: Check for database URL
echo ""
echo "${BLUE}Step 4: Database configuration...${NC}"

if [ -f ".env.local" ]; then
    DATABASE_URL=$(grep "DATABASE_URL" .env.local | cut -d'=' -f2-)
    if [ -n "$DATABASE_URL" ]; then
        echo "${GREEN}✓ DATABASE_URL found in .env.local${NC}"
    else
        echo "${YELLOW}⚠ DATABASE_URL not set in .env.local${NC}"
        setup_database
    fi
else
    echo "${YELLOW}⚠ .env.local not found${NC}"
    setup_database
fi

setup_database() {
    echo ""
    echo "${YELLOW}========================================${NC}"
    echo "${YELLOW}DATABASE SETUP REQUIRED${NC}"
    echo "${YELLOW}========================================${NC}"
    echo ""
    echo "You need a PostgreSQL database. Options:"
    echo ""
    echo "1. ${GREEN}Neon (Recommended)${NC} - https://neon.tech"
    echo "   - Free tier: 500MB storage"
    echo "   - Sign up → Create project → Copy connection string"
    echo ""
    echo "2. ${GREEN}Supabase${NC} - https://supabase.com"
    echo "   - Free tier: 500MB storage"
    echo ""
    echo "3. ${GREEN}Local PostgreSQL${NC}"
    echo "   - Install PostgreSQL locally"
    echo ""
    echo "${BLUE}Paste your DATABASE_URL here:${NC}"
    read -r db_url

    if [ -z "$db_url" ]; then
        echo "${RED}❌ No database URL provided${NC}"
        exit 1
    fi

    echo "DATABASE_URL=$db_url" > .env.local
    echo "${GREEN}✓ Database configured${NC}"
}

# Step 5: Generate Prisma client and run migrations
echo ""
echo "${BLUE}Step 5: Setting up database...${NC}"
npx prisma generate
npx prisma migrate deploy
echo "${GREEN}✓ Database tables created${NC}"

# Step 6: Seed data
echo ""
echo "${BLUE}Step 6: Seeding demo data...${NC}"
npx prisma db seed
echo "${GREEN}✓ Demo data loaded${NC}"

# Step 7: Build locally to verify
echo ""
echo "${BLUE}Step 7: Building for production...${NC}"
npm run build
echo "${GREEN}✓ Build successful${NC}"

# Step 8: Deploy to Vercel
echo ""
echo "${BLUE}Step 8: Deploying to Vercel...${NC}"
echo ""
echo "${YELLOW}This will open a browser for Vercel login if needed${NC}"
echo ""

# Check if already logged in
if ! vercel whoami &> /dev/null; then
    echo "${YELLOW}Please login to Vercel:${NC}"
    vercel login
fi

# Deploy
vercel --yes

echo ""
echo "${GREEN}========================================${NC}"
echo "${GREEN}🎉 DEPLOYMENT COMPLETE!${NC}"
echo "${GREEN}========================================${NC}"
echo ""
echo "Your Art Sales CRM is now live!"
echo ""
echo "${BLUE}Next steps:${NC}"
echo "1. Visit your Vercel dashboard to see the URL"
echo "2. Add the DATABASE_URL to Vercel Environment Variables:"
echo "   Vercel Dashboard → Project → Settings → Environment Variables"
echo "3. Redeploy if needed: vercel --prod"
echo ""
echo "${BLUE}Commands for future updates:${NC}"
echo "  git add . && git commit -m 'update' && git push"
echo "  (Auto-deploys to Vercel)"
echo ""
