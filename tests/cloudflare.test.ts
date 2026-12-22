import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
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
