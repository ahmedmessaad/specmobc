import { SITE_URL } from '@/lib/config'
import { serveIndex } from '@/lib/sitemap-xml'
import { SITEMAPS } from '@/lib/sitemaps'

export const dynamic = 'force-static'

export const GET = () =>
  serveIndex(async () => {
    const parts = await Promise.all(
      Object.entries(SITEMAPS).map(async ([name, urls]) => {
        const list = await urls()
        const dates = list.flatMap(u => u.lastmod ?? []).sort()
        return { size: list.length, loc: `${SITE_URL.replace(/\/$/, '')}/sitemaps/${name}`, lastmod: dates.at(-1) }
      }),
    )
    // Search Console reports an empty sitemap as an error, so it is left out until it has pages.
    return parts.filter(p => p.size > 0).map(({ loc, lastmod }) => ({ loc, lastmod }))
  })
