import type { Metadata } from 'next'
import Link from 'next/link'
import GuideCards from '@/app/components/guide/GuideCards'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import Page from '@/app/components/shared/Page'
import PhotoTile from '@/app/components/shared/PhotoTile'
import { api } from '@/lib/api'
import { getCatalog } from '@/lib/catalogServer'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList, buildItemList } from '@/lib/structuredData'
import { tintsFor } from '@/lib/tints'

/** The makers people in the US, UK, Canada and Europe buy from most. */
const FIRST = ['apple', 'samsung', 'google', 'motorola', 'oneplus', 'nothing', 'xiaomi', 'honor']

export async function generateMetadata(): Promise<Metadata> {
  const { brands } = await api.brands.compact()
  const phones = brands.reduce((sum, b) => sum + b.phone_count, 0)
  return buildMetadata({
    title: 'Phone Brands: Every Phone by Maker',
    description: `See ${phones.toLocaleString('en-US')} phones from ${brands.length} brands, including Apple, Samsung, Google and Motorola, with specs, prices and scores.`,
    path: ROUTES.brands,
  })
}

export default async function BrandsPage() {
  const [{ brands }, catalog] = await Promise.all([api.brands.compact(), getCatalog()])
  const top = FIRST.flatMap(slug => brands.find(b => b.brand_slug === slug) ?? [])
  const rest = brands.filter(b => !top.includes(b)).sort((a, b) => a.brand.localeCompare(b.brand))
  const count = (n: number) => `${n} phone${n === 1 ? '' : 's'}`

  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Brands', path: ROUTES.brands }])} />
      <JsonLd data={buildItemList('Phone brands', brands.map(b => ({ path: b.path, name: b.brand })))} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Brands' }]} />
        <header className="v3-head">
          <h1 className="v3-h1">Phone brands</h1>
          <p className="v3-lead">Choose a maker to see all its phones, newest first.</p>
        </header>
        <ul className="br">
          {top.map(b => {
            const phones = catalog.filter(p => p.brand === b.brand && p.main_image_url && p.overall_score != null).slice(0, 3)
            const tints = tintsFor(phones.map(p => p.id))
            return (
              <li key={b.brand_slug}>
                <Link href={b.path}>
                  <span className="pr-pics">{phones.map((p, i) => <PhotoTile key={p.id} phone={p} color={tints[i].tile} />)}</span>
                  <h2>{b.brand}</h2>
                  <p>{count(b.phone_count)}</p>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
      <section className="v3-sec">
        <div className="v3-wrap">
          <h2 className="v3-h2">More brands</h2>
          <ul className="hm-needs">{rest.map(b => <li key={b.brand_slug}><Link href={b.path} prefetch={false}>{b.brand}<small>{count(b.phone_count)}</small></Link></li>)}</ul>
        </div>
      </section>
      <GuideCards title="Choosing between brands" slugs={['switching-from-iphone-to-android', 'how-long-will-a-phone-last', 'how-much-should-you-spend-on-a-phone']} />
    </Page>
  )
}
