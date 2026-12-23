import type { NextConfig } from 'next'

// Only scripts/build-cloudflare.mjs sets STATIC_EXPORT. Vercel never does. Types are
// checked by `build:cloudflare` first, while the API route is still in place.
const staticExport = process.env.STATIC_EXPORT === '1'

const nextConfig: NextConfig = {
  ...(staticExport ? { output: 'export' as const, typescript: { ignoreBuildErrors: true } } : {}),
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // Vercel adds this by itself; Cloudflare does not.
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        ],
      },
    ]
  },
}

export default nextConfig
