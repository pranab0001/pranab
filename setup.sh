#!/bin/bash

# Art Sales CRM - Quick Setup & Deploy Script

echo "🎨 Art Sales CRM - Production Setup"
echo "===================================="

# Check prerequisites
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 20+"
    exit 1
fi

if ! command -v git &> /dev/null; then
    echo "❌ Git not found. Please install Git"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup environment
echo "🔧 Setting up environment..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "✅ Created .env.local - please edit with your database URL"
fi

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

# Run migrations
echo "🔄 Running database migrations..."
npx prisma migrate dev --name init

# Seed data
echo "🌱 Seeding database with demo data..."
npx prisma db seed

# Build for production
echo "🏗️ Building for production..."
npm run build

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your DATABASE_URL"
echo "2. Run 'npm run dev' to start locally"
echo "3. Or deploy to Vercel:"
echo "   - Install Vercel CLI: npm install -g vercel"
echo "   - Login: vercel login"
echo "   - Deploy: vercel"
echo ""
