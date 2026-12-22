import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

// Node resolves neither the @/ alias nor JSX, so the form component is stubbed.
const register = `export const PRODUCT_ID = 'akamoto-prophecies'
export const product = () => ({ id: PRODUCT_ID, stage: 'concept', waitlist: { enabled: true } })`

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === '@/components/Register') return { url: `data:text/javascript,${encodeURIComponent(register)}`, shortCircuit: true }
    if (specifier.startsWith('@/')) return next(new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href, context)
    if (specifier === './store') return next('./store.ts', context)
    return next(specifier, context)
  },
})

const { POST } = await import('../app/api/waitlist/route.ts')

const post = async (body: string) => {
  const res = await POST(new Request('https://akamoto.io/api/waitlist', { method: 'POST', body }))
  return { status: res.status, body: await res.json() }
}

test('a JSON null body is rejected like any other body without a product', async () => {
  const rejected = { status: 404, body: { error: 'Unknown product' } }
  for (const body of ['null', '{}', '{bad']) assert.deepEqual(await post(body), rejected, body)
})

test('a known product without a valid email is a 400', async () => {
  assert.deepEqual(await post('{"productId":"akamoto-prophecies"}'), { status: 400, body: { error: 'Valid email required' } })
})
