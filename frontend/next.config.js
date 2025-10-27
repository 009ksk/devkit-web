/** @type {import('next').NextConfig} */
const nextConfig = {
  // Export static HTML with `next export` after build
  // This makes the app suitable for static hosting (SSG)
  output: 'export',
  // Keep react strict behavior; no special server features used by the app
}

module.exports = nextConfig
