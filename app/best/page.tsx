import type { Metadata } from 'next'
import Link from 'next/link'
import GuideCards from '@/app/components/guide/GuideCards'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import Page from '@/app/components/shared/Page'
import PhotoTile from '@/app/components/shared/PhotoTile'
import { api } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'
import { tintsFor } from '@/lib/tints'

export const metadata: Metadata = buildMetadata({
  title: 'Best Phones: Top 10 Lists by Need and Budget',
  description:
    'Top 10 phone lists for camera, battery life, gaming, fast charging, small size, foldables and every budget, with prices and store links.',
  path: ROUTES.best,
})

const TITLES: Record<string, string> = { by_use: 'By what you need', by_budget: 'By budget' }

export default async function BestHubPage() {
  const { groups } = await api.discover.bestHub()
  const lists = groups.flatMap(g => g.categories)
  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Best phones', path: ROUTES.best }])} />
      <JsonLd data={lists.length ? buildItemList('Best phone lists', lists.map(t => ({ path: t.path, name: t.title }))) : null} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Best phones' }]} />
        <header className="v3-head">
          <h1 className="v3-h1">Best phones</h1>
          <p className="v3-lead">Pick what matters to you, or start from your budget. Every list has up to ten phones you can buy now.</p>
        </header>
        {groups.map(group => {
          const tints = tintsFor(group.categories.map(c => c.top_phone?.id ?? 0))
          return (
            <section key={group.id} className="bh">
              <h2 className="v3-h2">{TITLES[group.id] ?? group.title}</h2>
              <ul>
                {group.categories.map((c, i) => (
                  <li key={c.slug}>
                    <Link href={c.path}>
                      <PhotoTile phone={{ main_image_url: c.top_phone?.main_image_url ?? null }} color={tints[i].tile} />
                      <span><b>{c.title}</b>{c.top_phone ? `Number 1: ${c.top_phone.display_name}` : 'New phones are being added'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <section className="v3-sec">
        <div className="v3-wrap">
          <div className="hm-band">
            <div><h2 className="v3-h2">Want your own list?</h2><p className="v3-lead">Set your exact budget and choose what matters most.</p></div>
            <Link href={ROUTES.pick} className="v3-btn">Open Phone Finder</Link>
          </div>
        </div>
      </section>
      <GuideCards title="Before you choose" slugs={['how-much-should-you-spend-on-a-phone', 'choose-a-phone-camera-by-what-you-shoot', 'how-long-will-a-phone-last']} />
    </Page>
  )
}
