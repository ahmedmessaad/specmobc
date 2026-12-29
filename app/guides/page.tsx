// app/guides/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import Page from '@/app/components/shared/Page'
import { GUIDES, readMinutes } from '@/lib/guides'
import { guideImage } from '@/lib/guides/images'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'

export const metadata: Metadata = buildMetadata({
  title: 'Phone Buying Guides: Plain-English Help Before You Buy',
  description:
    'Clear guides to buying a phone: when to buy, last year’s model or this year’s, how long a phone lasts on updates, refurbished phones and switching to Android.',
  path: GUIDE_ROUTES.index,
})

export default function GuidesPage() {
  // Newest first. The sort is stable, so guides with the same date keep the order they have in lib/guides/index.ts.
  const guides = [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated))

  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Guides', path: GUIDE_ROUTES.index }])} />
      <JsonLd data={buildItemList('Phone buying guides', guides.map(g => ({ path: GUIDE_ROUTES.article(g.slug), name: g.title })))} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Guides' }]} />
        <header className="v3-head">
          <h1 className="v3-h1">Phone buying guides</h1>
          <p className="v3-lead">Short answers to the questions people ask before they buy a phone.</p>
        </header>
        <ul className="gl">
          {guides.map((g, i) => {
            const image = guideImage(g.slug)
            return (
              <li key={g.slug}>
                <Link href={GUIDE_ROUTES.article(g.slug)} prefetch={false}>
                  {image && <img src={image.src} alt="" width={image.width} height={image.height} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" />}
                  <h2>{g.title}</h2>
                  <p>{g.description}</p>
                  <p className="v3-small">{readMinutes(g)} min read</p>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <section className="v3-sec">
        <div className="v3-wrap">
          <div className="hm-band">
            <div><h2 className="v3-h2">Ready to choose?</h2><p className="v3-lead">Set your budget and see the phones that fit.</p></div>
            <Link href={ROUTES.pick} className="v3-btn">Open Phone Finder</Link>
          </div>
        </div>
      </section>
    </Page>
  )
}
