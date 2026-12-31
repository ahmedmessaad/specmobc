import type { Metadata } from 'next'
import Link from 'next/link'
import BudgetPick from '@/app/components/finder/BudgetPick'
import GuideCards from '@/app/components/guide/GuideCards'
import HomeCompare from '@/app/components/home/HomeCompare'
import JsonLd from '@/app/components/JsonLd'
import Page from '@/app/components/shared/Page'
import PairCards from '@/app/components/shared/PairCards'
import PhotoTile from '@/app/components/shared/PhotoTile'
import SearchBox from '@/app/components/shared/SearchBox'
import Price from '@/app/components/shared/Price'
import { getCatalog } from '@/lib/catalogServer'
import { GUIDE_ROUTES, ROUTES } from '@/lib/config'
import { findPhones, popularPairs, starterPhones, strongAndWeak } from '@/lib/finder'
import { DEFAULT_DIAL_VALUE } from '@/lib/priceTiers'
import { OG_IMAGES, buildMetadata } from '@/lib/seo'
import { buildOrganization, buildWebSite } from '@/lib/structuredData'
import { tintsFor } from '@/lib/tints'

export const metadata: Metadata = buildMetadata({
  title: 'Specmob: Find the Best Phone for Your Budget and Compare',
  description:
    'Find the best phone for your budget, compare up to three side by side, and see top 10 lists for camera, battery life, gaming and more.',
  path: '/',
  image: OG_IMAGES.default,
  imageAlt: 'Specmob: compare phones before you buy',
  absoluteTitle: true,
})

const BUDGETS = [300, 500, 700, 1000, 1500]

const NEEDS = [
  ['Best cameras', 'camera-phones'], ['Longest battery life', 'battery-life-phones'], ['Gaming', 'gaming-phones'], ['Fast charging', 'fast-charging-phones'],
  ['Small phones', 'compact-phones'], ['Light phones', 'lightweight-phones'], ['Folding phones', 'foldable-phones'], ['Water resistant', 'water-resistant-phones'],
  ['Under $300', 'phones-under-300'], ['Under $500', 'phones-under-500'], ['Under $700', 'phones-under-700'], ['Under $1,000', 'phones-under-1000'],
] as const

export default async function HomePage() {
  const catalog = await getCatalog()
  const first = findPhones(catalog, DEFAULT_DIAL_VALUE, [], 1).phones[0]
  const seen = new Set<number>()
  const picks = BUDGETS.flatMap(budget => {
    const phone = findPhones(catalog, budget, [], 5).phones.find(p => (p.price_usd as number) <= budget && !seen.has(p.id))
    if (!phone) return []
    seen.add(phone.id)
    return [{ budget, phone }]
  })
  const tints = tintsFor(picks.map(p => p.phone.id))

  return (
    <Page className="hm">
      <JsonLd data={buildWebSite()} />
      <JsonLd data={buildOrganization()} />

      <section className="hm-top">
        <div className="v3-wrap">
          <div className="hm-head">
            <h1 className="v3-h1">Find the best phone for your budget</h1>
            <SearchBox big placeholder="Search for a phone" />
          </div>
          {first && <BudgetPick first={first} />}
        </div>
      </section>

      <HomeCompare starters={starterPhones(catalog)} />

      {picks.length > 0 && (
        <section className="v3-sec">
          <div className="v3-wrap">
            <h2 className="v3-h2">Best phone at each price</h2>
            <ul className="hm-picks">
              {picks.map(({ budget, phone }, i) => (
                <li key={budget}>
                  <span className="hm-bud">Under ${budget.toLocaleString('en-US')}</span>
                  <PhotoTile phone={phone} color={tints[i].tile} />
                  <div className="hm-txt"><h3 className="v3-h3"><Link href={phone.path} prefetch={false}>{phone.display_name}</Link></h3><p>{strongAndWeak(phone).good}</p></div>
                  <Price usd={phone.price_usd} />
                </li>
              ))}
            </ul>
            <p className="v3-small fd-guide">Prices are a guide. The store shows the real one.</p>
          </div>
        </section>
      )}

      <PairCards title="Popular comparisons" pairs={popularPairs(catalog).slice(0, 6)} />

      <section className="v3-sec">
        <div className="v3-wrap">
          <h2 className="v3-h2">Find a phone by what you need</h2>
          <ul className="hm-needs">
            {NEEDS.map(([label, slug]) => <li key={slug}><Link href={ROUTES.category(slug)} prefetch={false}>{label}</Link></li>)}
            <li><Link href={ROUTES.brands} prefetch={false}>All brands</Link></li>
          </ul>
        </div>
      </section>

      <section className="v3-sec">
        <div className="v3-wrap">
          <div className="hm-band">
            <div><h2 className="v3-h2">How long will your next phone last?</h2><p className="v3-lead">See what ends a phone&apos;s life, and how many years of updates to look for.</p></div>
            <Link href={GUIDE_ROUTES.article('how-long-will-a-phone-last')} className="v3-btn">Read the guide</Link>
          </div>
        </div>
      </section>

      <GuideCards title="Before you buy" slugs={['how-much-should-you-spend-on-a-phone', 'last-years-flagship-or-this-years-phone', 'choose-a-phone-camera-by-what-you-shoot']} />
    </Page>
  )
}
