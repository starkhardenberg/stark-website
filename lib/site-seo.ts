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
 * op de server ontbreekt hij. Daarom leggen we CONTEXT in next.config.mjs
 * vast als STARK_NETLIFY_CONTEXT.
 * Indexeren niet: dat loopt via siteEnvBlocksIndexing().
 */
function netlifyContext(): string | undefined {
  const baked = process.env.STARK_NETLIFY_CONTEXT?.trim()
  if (baked) return baked
  const live = process.env.CONTEXT?.trim()
  if (live) return live
  return undefined
}

/** Productie-deploy op Netlify (CONTEXT production). */
export function isProductionDeploy(): boolean {
  const ctx = netlifyContext()
  if (ctx === 'production') return true
  if (ctx === 'deploy-preview' || ctx === 'branch-deploy') return false
  if (process.env.NODE_ENV === 'development') return false
  return true
}

export function isSiteProduction(): boolean {
  return isProductionDeploy()
}

/**
 * Concept-verhalen alleen lokaal (dev) of op Netlify preview/branch-deploy.
 * Bij twijfel verborgen, ook na een herberekening op de server.
 */
export function magConceptVerhalenTonen(): boolean {
  if (process.env.NODE_ENV === 'development') return true
  const ctx = netlifyContext()
  return ctx === 'deploy-preview' || ctx === 'branch-deploy'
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
