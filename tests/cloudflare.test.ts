import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import nextConfig from '../next.config.ts'

test('cloudflare/_headers carries every header next.config.ts sets', async () => {
  const file = fs.readFileSync(new URL('../cloudflare/_headers', import.meta.url), 'utf8')
  const lines = new Set(file.split('\n').map((line) => line.trim()))
  for (const { headers } of await nextConfig.headers!()) {
    for (const { key, value } of headers) {
      assert.ok(lines.has(`${key}: ${value}`), `missing in cloudflare/_headers: ${key}`)
    }
  }
})

test('the Worker redirects /api/waitlist/ like Next, keeping method and query', async () => {
  const route = 'export const GET = () => new Response(); export const POST = GET'
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier === '../app/api/waitlist/route') return { url: `data:text/javascript,${encodeURIComponent(route)}`, shortCircuit: true }
      if (specifier === '../next.config') return next('../next.config.ts', context)
      return next(specifier, context)
    },
  })
  const { default: worker } = await import('../cloudflare/worker.ts')
  const assets = { ASSETS: { fetch: async () => new Response(null, { status: 404 }) } }
  const res = await worker.fetch(new Request('https://example.com/api/waitlist/?a=1', { method: 'POST', body: '{}' }), assets)
  assert.equal(res.status, 308)
  assert.equal(res.headers.get('location'), '/api/waitlist?a=1')
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
})

function renderPrivacy(staticExport: string) {
  const require = createRequire(import.meta.url)
  const source = fs.readFileSync(new URL('../app/privacy/page.tsx', import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } })
  const page: { default?: () => ReactNode } = {}
  process.env.STATIC_EXPORT = staticExport
  try {
    new Function('require', 'exports', outputText)(require, page)
    return renderToStaticMarkup(page.default!())
  } finally {
    delete process.env.STATIC_EXPORT
  }
}

test('/privacy names the host of the build it is in', () => {
  const cloudflare = renderPrivacy('1')
  assert.match(cloudflare, /Cloudflare handles technical requests/)
  assert.doesNotMatch(cloudflare, /Vercel/)
  assert.match(cloudflare, /Cloudflare Web Analytics counts page visits/)
  const vercel = renderPrivacy('')
  assert.match(vercel, /Vercel handles technical requests.*Vercel Web Analytics/)
  assert.doesNotMatch(vercel, /Cloudflare handles technical requests/)
  assert.match(vercel, /Cloudflare Web Analytics counts page visits/)
})
