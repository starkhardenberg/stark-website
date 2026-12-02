import type { Metadata } from 'next'

/** Canonieke site. Ook op staging en previews wijzen canonicals hierheen. */
export const SITE_URL = 'https://www.starkhardenberg.nl'

export const SITE_PATHS = [
  '/',
  '/trainen',
  '/drop-in',
  '/coaching',
  '/zakelijk',
  '/zakelijk/leiderschap-1-op-1',
  '/zakelijk/duurzame-inzetbaarheid',
  '/zakelijk/draagkracht',
  '/momentum',
  '/impact',
  '/samen-stark',
  '/team',
  '/kennismaken',
  '/contact',
  '/privacy',
  '/voorwaarden',
] as const

export type SitePagePath = (typeof SITE_PATHS)[number]

/** Waarden die indexeren uitzetten. Alles daarbuiten, ook een lege variabele, indexeert. */
const NOINDEX_ENVS = new Set(['preview', 'staging'])

function readEnv(name: string): string | undefined {
  // process.env[name], niet process.env.NAME: Next vervangt de punt-vorm
  // tijdens de build. Bij een herberekening op de server moet de echte waarde gelden.
  const value = process.env[name]
  if (typeof value !== 'string') return undefined
  const normalized = value.trim().toLowerCase()
  return normalized || undefined
}

/**
 * Expliciete omgeving. Ontbreekt SITE_ENV, dan telt NEXT_PUBLIC_SITE_ENV.
 * Ontbreken beide, dan is de stand productie.
 */
export function getSiteEnv(): string {
  return readEnv('SITE_ENV') ?? readEnv('NEXT_PUBLIC_SITE_ENV') ?? 'production'
}

/** Alleen preview of staging blokkeert. Een ontbrekende variabele indexeert. */
export function siteEnvBlocksIndexing(): boolean {
  const env = readEnv('SITE_ENV') ?? readEnv('NEXT_PUBLIC_SITE_ENV')
  return env !== undefined && NOINDEX_ENVS.has(env)
}

/**
 * Netlify CONTEXT is alleen tijdens de build gezet. Bij een herberekening
 * op de server ontbreekt hij. Concept-verhalen blijven daarop leunen.
 * Indexeren niet: dat loopt via siteEnvBlocksIndexing().
 */
export function isProductionDeploy(): boolean {
  return process.env.CONTEXT === 'production'
}

export function isSiteProduction(): boolean {
  return isProductionDeploy()
}

export function getSiteUrl(): string {
  return SITE_URL
}

export function getSiteRobots(): NonNullable<Metadata['robots']> {
  if (siteEnvBlocksIndexing()) {
    return { index: false, follow: false }
  }

  return { index: true, follow: true }
}
