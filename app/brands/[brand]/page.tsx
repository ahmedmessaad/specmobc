import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import BrandPhones from '@/app/components/brand/BrandPhones'
import GuideCards from '@/app/components/guide/GuideCards'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import { QuestionList } from '@/app/components/shared/Fold'
import Page from '@/app/components/shared/Page'
import { getBrand } from '@/lib/api'
import { getBrandInfo } from '@/lib/brandData'
import { getCatalog } from '@/lib/catalogServer'
import { ROUTES } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import { buildMetadata, noindexMetadata } from '@/lib/seo'
import { brandParams } from '@/lib/static-params'
import { buildBreadcrumbList, buildCollectionPage, phoneEntries } from '@/lib/structuredData'

export const generateStaticParams = brandParams

interface PageProps {
  params: Promise<{ brand: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brand: slug } = await params
  const stats = await getBrand(slug)
  if (!stats) return { title: 'Brand not found', robots: { index: false, follow: true } }

  const title = `${stats.brand} Phones: Specs, Prices & Scores`
  if (!stats.indexable) return noindexMetadata(stats.path, title)

  const range =
    stats.price_range.min != null && stats.price_range.max != null
      ? `, priced from ${formatUsd(stats.price_range.min)} to ${formatUsd(stats.price_range.max)}`
      : ''
  const top = stats.top_phones[0]

  return buildMetadata({
    title,
    description:
      `Browse ${stats.total_phones} ${stats.brand} phones${range}. ` +
      `${top ? `Top rated: ${top.display_name}. ` : ''}Compare specs, prices and scores on Specmob.`,
    path: stats.path,
    image: top?.main_image_url,
    imageAlt: top?.display_name,
  })
}

export default async function BrandPage({ params }: PageProps) {
  const { brand: slug } = await params
  const stats = await getBrand(slug)
  if (!stats) notFound()

  const { brand, price_range: { min, max }, latest_phone: latest } = stats
  const phones = (await getCatalog()).filter(p => p.brand === brand)
  const info = getBrandInfo(stats.brand_slug)
  const best = [...phones].filter(p => p.overall_score != null).sort((a, b) => (b.overall_score as number) - (a.overall_score as number))[0]
  const lists = stats.categories.filter(c => c.best_rank <= 10)

  const questions = [
    min != null && max != null && { q: `How much do ${brand} phones cost?`, a: `The ${brand} phones we list run from ${formatUsd(min)} to ${formatUsd(max)}. Prices change with the country and the storage size, so check the store before you order.` },
    latest && { q: `What is the newest ${brand} phone?`, a: `The newest one we list is the ${latest.display_name}${stats.latest_year ? `, from ${stats.latest_year}` : ''}.` },
    best && { q: `Which ${brand} phone scores highest?`, a: `The ${best.display_name}, with ${(best.overall_score as number).toFixed(1)} out of 10. Look at the price as well before you choose.` },
    info && { q: `What software do ${brand} phones run?`, a: `${info.os.replace(' \u00b7 ', ' with ')}. The years of updates differ between models, so check the one you want.` },
  ].filter((x): x is { q: string; a: string } => !!x)

  return (
    <Page>
      <JsonLd
        data={buildBreadcrumbList([
          { name: 'Home', path: ROUTES.home },
          { name: 'Brands', path: ROUTES.brands },
          { name: brand, path: stats.path },
        ])}
      />
      <JsonLd data={buildCollectionPage(`${brand} phones`, stats.path, `${phones.length} ${brand} phones with specs, prices and scores.`, phoneEntries(phones.slice(0, 24)))} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Brands', path: ROUTES.brands }, { name: brand }]} />
        <header className="v3-head">
          <h1 className="v3-h1">{brand} phones</h1>
          <p className="v3-lead">{info?.description ?? `All ${phones.length} ${brand} phones we list, newest first.`}</p>
        </header>
        <BrandPhones path={stats.path} phones={phones} />
      </div>
      {lists.length > 0 && (
        <section className="v3-sec">
          <div className="v3-wrap v3-two">
            <h2 className="v3-h2">{brand} in our top 10 lists</h2>
            <ul className="v3-rows">{lists.map(c => <li key={c.slug}><Link prefetch={false} href={c.path}><span><b>{c.title}</b>Highest place: number {c.best_rank}</span></Link></li>)}</ul>
          </div>
        </section>
      )}
      <QuestionList title={`Questions about ${brand} phones`} items={questions} />
      <section className="v3-sec">
        <div className="v3-wrap">
          <h2 className="v3-h2">Look at other brands</h2>
          <ul className="hm-needs">
            {stats.similar_brands.map(b => <li key={b.brand_slug}><Link prefetch={false} href={b.path}>{b.brand}</Link></li>)}
            <li><Link prefetch={false} href={ROUTES.brands}>All brands</Link></li>
          </ul>
        </div>
      </section>
      <GuideCards title="Before you buy" slugs={['how-much-should-you-spend-on-a-phone', 'last-years-flagship-or-this-years-phone', 'how-long-will-a-phone-last']} />
    </Page>
  )
}
