import { GET, POST } from '../app/api/waitlist/route'
import nextConfig from '../next.config'

type Env = { ASSETS: { fetch(req: Request): Promise<Response> } }

const ALLOW = 'GET, HEAD, OPTIONS, POST'

function waitlist(req: Request): Response | Promise<Response> {
  if (req.method === 'GET' || req.method === 'HEAD') return GET(req)
  if (req.method === 'POST') return POST(req)
  return new Response(null, { status: req.method === 'OPTIONS' ? 204 : 405, headers: { Allow: ALLOW } })
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (new URL(req.url).pathname !== '/api/waitlist') return env.ASSETS.fetch(req)
    const res = await waitlist(req)
    // Cloudflare applies _headers to static files only, never to Worker responses.
    for (const { headers } of (await nextConfig.headers?.()) ?? []) {
      for (const { key, value } of headers) res.headers.set(key, value)
    }
    return res
  },
}
