export interface RobotsManifest {
  id?: string
  name?: string
  canonical: string
  policy?: {
    privatePaths?: string[]
    publicApiPaths?: string[]
    training?: 'allow' | 'disallow'
  }
}

export interface RobotsRule {
  userAgent: string | string[]
  allow?: string[]
  disallow?: string[]
}

export const TRAINING_BOTS: string[]
export const AGENT_READ_BOTS: string[]
export function robotsPolicy(manifest: RobotsManifest): { rules: RobotsRule[]; sitemap: string }
export function renderRobotsTxt(manifest: RobotsManifest): string
export function toNextRobots(manifest: RobotsManifest): { rules: RobotsRule[]; sitemap: string }
