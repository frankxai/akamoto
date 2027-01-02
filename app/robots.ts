import type { MetadataRoute } from 'next'
import { AGENT_READ_BOTS, TRAINING_BOTS } from '../ax/render/robots.mjs'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://akamoto.io'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  const disallow = ['/api/']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: AGENT_READ_BOTS, allow: '/', disallow },
      { userAgent: TRAINING_BOTS, allow: '/', disallow },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
