// Static export for Cloudflare Workers. Vercel keeps using `pnpm build`.
import { spawnSync } from 'node:child_process'
import { copyFileSync, renameSync } from 'node:fs'

// A static export refuses the force-dynamic waitlist route, so app/api steps out of
// app/ while Next builds. cloudflare/worker.ts bundles the same route file afterwards.
const API = 'app/api'
const PARKED = '.api-parked'

// Keep this process alive on Ctrl-C so the finally block can put the route back.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {})

// The export must not bake a one-time Register count into the home page.
const { KV_REST_API_URL, KV_REST_API_TOKEN, ...env } = process.env

let status
renameSync(API, PARKED)
try {
  status = spawnSync('pnpm', ['exec', 'next', 'build'], {
    stdio: 'inherit',
    env: { ...env, STATIC_EXPORT: '1' },
    shell: process.platform === 'win32',
  }).status
} finally {
  renameSync(PARKED, API)
}
if (status !== 0) process.exit(status ?? 1)

copyFileSync('cloudflare/_headers', 'out/_headers')
