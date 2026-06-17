/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  images: {
    unoptimized: true,
  },
  // For static export (optional - remove if using Vercel with serverless)
  // output: 'export',
}

module.exports = nextConfig
