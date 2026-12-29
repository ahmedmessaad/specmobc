import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import CategoryAnswers from '@/app/components/category/CategoryAnswers'
import CategoryPageClient, { type BuyOffer } from '@/app/components/category/CategoryPageClient'
import GuideLinks from '@/app/components/GuideLinks'
import JsonLd from '@/app/components/JsonLd'
import { api, getCategory, optional } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { buildMetadata, noindexMetadata, ogImageUrl } from '@/lib/seo'
import { categoryParams } from '@/lib/static-params'
import { LIST_SIZE, categoryDescription, categoryHeading, categoryLede } from '@/lib/categoryCopy'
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

  if (!data.indexable) return noindexMetadata(data.path, title)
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
  const buy: Record<number, BuyOffer | undefined> = data.buy ?? {}
  const name = categoryHeading(data, year)

  return (
    <>
      <JsonLd
        data={buildBreadcrumbList([
          { name: 'Home', path: ROUTES.home },
          { name: 'Best phones', path: ROUTES.best },
          { name, path: data.path },
        ])}
      />
      <JsonLd
        data={data.phones.length ? buildItemList(name, phoneEntries(data.phones), categoryDescription(data, year)) : null}
      />
      <CategoryPageClient
        data={data}
        categories={list?.categories ?? []}
        year={year}
        updatedLabel={updatedLabel(data.updated_at)}
        lede={categoryLede(data)}
        tradeOff={data.top_weakness ?? null}
        buy={buy}
        answers={<CategoryAnswers data={data} year={year} />}
        guides={<GuideLinks category={data.slug} />}
      />
    </>
  )
}
