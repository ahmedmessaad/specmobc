import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import BestList from '@/app/components/best/BestList'
import GuideLinks from '@/app/components/GuideLinks'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import { QuestionList } from '@/app/components/shared/Fold'
import Page from '@/app/components/shared/Page'
import PairCards from '@/app/components/shared/PairCards'
import { api, getCategory, optional } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import { buildMetadata, noindexMetadata, ogImageUrl } from '@/lib/seo'
import { categoryParams } from '@/lib/static-params'
import { LIST_SIZE, categoryAnswer, categoryDescription, categoryHeading, categoryLede, categoryQuestion } from '@/lib/categoryCopy'
import { buildBreadcrumbList, buildItemList, phoneEntries } from '@/lib/structuredData'

export const generateStaticParams = categoryParams

interface PageProps {
  params: Promise<{ category: string }>
}

const currentYear = (): number => new Date().getFullYear()

/** The day the list last really changed. No date is shown when it is unknown. */
function updatedLabel(iso?: string | null): string | null {
  return iso ? new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category: slug } = await params
  const data = await getCategory(slug, { limit: LIST_SIZE })
  if (!data) return { title: 'Best Phones', robots: { index: false, follow: true } }

  const year = currentYear()
  const title = categoryHeading(data, year)

  if (!data.indexable) return noindexMetadata(data.path, title, categoryDescription(data, year))
  return buildMetadata({
    title,
    description: categoryDescription(data, year),
    path: data.path,
    image: ogImageUrl(data.path),
    imageAlt: `${title} on Specmob`,
  })
}

export default async function CategoryPage({ params }: PageProps) {
  const { category: slug } = await params
  const [data, list] = await Promise.all([
    getCategory(slug, { limit: LIST_SIZE }),
    optional(api.categories.list()),
  ])
  if (!data) notFound()
  if (data.alias_of) permanentRedirect(data.path)

  const year = currentYear()
  const name = categoryHeading(data, year)
  const updated = updatedLabel(data.updated_at)
  const { phones } = data
  const others = (list?.categories ?? []).filter(c => !c.parent && c.slug !== data.slug)
  const budgets = data.budgets ?? []
  const parent = data.parent ? list?.categories.find(c => c.slug === data.parent) : undefined
  const base = data.parent ?? data.slug
  const priority = base.startsWith('camera') ? 'camera' : base.startsWith('battery') ? 'battery' : base.startsWith('gaming') ? 'performance' : base.startsWith('compact') ? 'compact' : null
  const priced = phones.filter(p => p.price_usd != null).sort((a, b) => (a.price_usd as number) - (b.price_usd as number))
  const question = categoryQuestion(data, year)
  const answer = categoryAnswer(data, year)
  const questions = [
    question && answer && { q: question, a: answer },
    priced.length > 1 && { q: 'Which phone on this list costs the least?', a: `The ${priced[0].display_name}, at about ${formatUsd(priced[0].price_usd)}. Prices change, so check the store before you order.` },
    phones.length > 0 && { q: 'Can a maker pay to be on this list?', a: 'No. Nobody can pay for a place or a higher position. We may earn a commission when you buy through a store link, and it never changes the order.' },
  ].filter((x): x is { q: string; a: string } => !!x)

  return (
    <Page>
      <JsonLd
        data={buildBreadcrumbList([
          { name: 'Home', path: ROUTES.home },
          { name: 'Best phones', path: ROUTES.best },
          ...(parent ? [{ name: parent.title, path: parent.path }] : []),
          { name, path: data.path },
        ])}
      />
      <JsonLd data={phones.length ? buildItemList(name, phoneEntries(phones), categoryDescription(data, year)) : null} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Best phones', path: ROUTES.best }, ...(parent ? [{ name: parent.title, path: parent.path }] : []), { name: data.title }]} />
        <header className="v3-head">
          <h1 className="v3-h1">{name}</h1>
          <p className="v3-lead">{categoryLede(data) || 'We are still checking which phones on this list you can buy. Try another list, or set your budget in Phone Finder.'}</p>
          {updated && <p className="v3-small">Updated {updated}</p>}
        </header>
        {budgets.length > 0 && (
          <nav className="v3-chips" aria-label="Budget">
            <span>Budget</span>
            {budgets.map(b => (
              <Link key={b.path} href={b.path} prefetch={false} className="v3-chip" aria-current={b.current ? 'page' : undefined}>
                {b.cap == null ? 'Any price' : `Under $${b.cap.toLocaleString('en-US')}`}
              </Link>
            ))}
            <Link href={priority ? `${ROUTES.pick}?priority=${priority}` : ROUTES.pick} prefetch={false} className="bl-own">Set your own</Link>
          </nav>
        )}
        {phones.length > 0
          ? <BestList slug={data.slug} path={data.path} phones={phones} buy={data.buy ?? {}} />
          : <Link href={ROUTES.pick} className="v3-btn">Open Phone Finder</Link>}
      </div>
      {phones.length > 1 && <PairCards title="Compare the top phones" pairs={[phones.slice(0, 2), ...(phones.length > 2 ? [[phones[0], phones[2]], phones.slice(0, 3)] : [])]} />}
      <QuestionList title="Good to know before you buy" items={questions} />
      <section className="v3-sec">
        <div className="v3-wrap">
          <h2 className="v3-h2">Other lists</h2>
          <ul className="hm-needs">
            {others.map(c => <li key={c.slug}><Link href={c.path} prefetch={false}>{c.title}</Link></li>)}
            <li><Link href={ROUTES.pick} prefetch={false}>Phone Finder</Link></li>
          </ul>
        </div>
      </section>
      <GuideLinks category={base} />
    </Page>
  )
}
