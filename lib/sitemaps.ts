import { ROUTES, SITE_URL } from '@/lib/config'
import { guideUrls } from '@/lib/sitemap-guides'
import { collect, entryToUrl, type U } from '@/lib/sitemap-xml'
import type { SitemapSection } from '@/lib/types'

const base = SITE_URL.replace(/\/$/, '')
const section = (name: SitemapSection['section']) => async (): Promise<U[]> => (await collect(name)).map(entryToUrl(base))

const PAGES = [
  ROUTES.home, ROUTES.pick, ROUTES.best, ROUTES.compare, ROUTES.brands, ROUTES.tradein,
  ROUTES.methodology, ROUTES.about, ROUTES.contact, ROUTES.fund, ROUTES.privacy, ROUTES.terms,
]

/** One sitemap per kind of page, so Search Console shows which kind is indexed. Only pages Google may index are listed. */
export const SITEMAPS: Record<string, () => Promise<U[]>> = {
  'pages.xml': async () => PAGES.map(path => ({ loc: `${base}${path}` })),
  'best.xml': section('categories'),
  'phones.xml': section('phones'),
  'comparisons.xml': section('compares'),
  'guides.xml': async () => guideUrls(base),
  'brands.xml': section('brands'),
}
