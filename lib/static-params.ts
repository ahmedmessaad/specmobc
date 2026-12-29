import known from './known-slugs.json'
import { api } from './api'
import { getCatalog } from './catalogServer'
import { ROUTES } from './config'
import { popularPairs } from './finder'
import { MAX_COMPARE, PAIR_SEPARATOR } from './routing'
import { collect } from './sitemap-xml'

// Written by scripts/build-known-slugs.mjs before every production build.
const KNOWN = known as unknown as {
  phones: string[] | null
  brands: string[] | null
  categories: string[] | null
  names?: Record<string, string>
}

export const phoneParams = () => (KNOWN.phones ?? []).map(slug => ({ slug }))

export const brandParams = () => (KNOWN.brands ?? []).map(brand => ({ brand }))

export const categoryParams = () => (KNOWN.categories ?? []).map(category => ({ category }))

function isCanonicalPair(slug: string): boolean {
  const parts = slug.split(PAIR_SEPARATOR)
  return (
    !slug.includes('/') &&
    parts.length >= 2 &&
    parts.length <= MAX_COMPARE &&
    slug === [...new Set(parts)].sort().join(PAIR_SEPARATOR)
  )
}

/**
 * Pairs that get their own HTML file: every indexable pair plus the ones linked as popular.
 * All other pairs are served by the client-rendered shell in app/compare-view.
 */
export async function compareParams(): Promise<{ phones: string }[]> {
  const [indexable, landing, catalog] = await Promise.all([collect('compares'), api.discover.compareLanding(), getCatalog()])
  const slugs = new Set(
    [...indexable.map(p => p.path), ...landing.most_compared.map(p => p.path), ...popularPairs(catalog).map(pair => ROUTES.comparePair(...pair.map(p => p.full_slug)))]
      .map(path => path.replace(/^\/compare\//, '')),
  )
  const pairs = [...slugs].filter(isCanonicalPair)
  // A static export refuses a dynamic route with no pages, so keep one (noindex, unlinked) until real pairs exist.
  if (!pairs.length) pairs.push(Object.keys(KNOWN.names ?? {}).slice(0, 2).sort().join(PAIR_SEPARATOR))
  return pairs.map(phones => ({ phones }))
}
