// app/compare/[phones]/page.tsx
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import ComparePageRest from '@/app/components/compare/ComparePageRest'
import CompareView from '@/app/components/compare/CompareView'
import JsonLd from '@/app/components/JsonLd'
import Page from '@/app/components/shared/Page'
import { getComparePair } from '@/lib/api'
import { comparedPhone } from '@/lib/comparedPhone'
import { ROUTES } from '@/lib/config'
import { buildMetadata, noindexMetadata, ogImageUrl } from '@/lib/seo'
import { buildBreadcrumbList } from '@/lib/structuredData'
import { compareParams } from '@/lib/static-params'
import { decodeSlug } from '@/lib/routing'

export const generateStaticParams = compareParams

interface PageProps {
  params: Promise<{ phones: string }>
}

// Google shows about 155 characters of a description. compareDescription already stays under 158.
function clip(text: string, max = 158): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  const base = lastSpace > 60 ? cut.slice(0, lastSpace) : cut
  return `${base.replace(/[\s,;:.\-\u2013]+$/, '')}\u2026`
}

// Page titles get " | Specmob" appended by the root template (10 chars). The
// wording from the page guide ('{A} vs {B}: Specs, Price & Score Compared') is
// used whenever it fits; for long names (mostly 3-4 phone pairs) it is
// shortened step by step instead of being cut off in search results.
const TITLE_BUDGET_PAIR = 64
const TITLE_BUDGET_MULTI = 50

function compareTitle(phones: { brand: string; name: string; display_name: string }[]): string {
  // "Apple iPhone 17e vs Apple iPhone Air" -> "Apple iPhone 17e vs iPhone Air"
  const names = phones
    .map((p, i) => (i > 0 && p.brand === phones[i - 1].brand ? p.name : p.display_name))
    .join(' vs ')

  const candidates = [
    `${names}: Specs, Price & Score Compared`,
    `${names}: Specs & Score Compared`,
    `${names}: Compared`,
  ]
  const budget = phones.length <= 2 ? TITLE_BUDGET_PAIR : TITLE_BUDGET_MULTI
  return candidates.find(t => t.length <= budget) ?? candidates[candidates.length - 1]
}

// Verdict first (it already opens with the winner's name), then every phone's score.
// The longest version that fits wins, so the sentence never ends mid-thought.
function compareDescription(
  phones: Array<{ name: string; overall_score: number | null; compare_score?: number | null }>,
  summary: string | null | undefined,
  names: string,
): string {
  const base = summary ?? `Side-by-side comparison of ${names}.`
  const scores = phones
    .map(p => ({ name: p.name, score: p.compare_score ?? p.overall_score }))
    .filter(p => p.score != null)
    .map(p => `${p.name} ${p.score!.toFixed(1)}`)
    .join(' vs ')
  const candidates = scores
    ? [`${base} Score: ${scores}. Full specs, prices and verdict.`, `${base} Score: ${scores}.`, base]
    : [`${base} Full specs, prices and verdict.`, base]
  return candidates.find(text => text.length <= 158) ?? base
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = decodeSlug((await params).phones)
  const res = await getComparePair(slug)
  if (!res || 'redirect' in res) return noindexMetadata(`/compare/${slug}`, 'Compare phones')

  const names = res.phones.map(p => p.display_name).join(' vs ')
  const title = compareTitle(res.phones)
  const description = compareDescription(res.phones, res.summary.text, names)

  return buildMetadata({
    title,
    description: clip(description),
    path: res.canonical.path,
    image: ogImageUrl(res.canonical.path),
    imageAlt: `${names} compared on Specmob`,
    noindex: !res.indexable,
  })
}

export default async function ComparePairPage({ params }: PageProps) {
  const slug = decodeSlug((await params).phones)
  const res = await getComparePair(slug)
  if (!res) notFound()
  if ('redirect' in res) permanentRedirect(res.redirect)
  if (res.canonical.path !== `/compare/${slug}`) permanentRedirect(res.canonical.path)

  const names = res.phones.map(p => p.display_name).join(' vs ')

  const phones = (await Promise.all(res.phones.map(p => comparedPhone(p.full_slug)))).filter(p => p !== null)

  return (
    <Page>
      <JsonLd
        data={buildBreadcrumbList([
          { name: 'Home', path: ROUTES.home },
          { name: 'Compare', path: ROUTES.compare },
          { name: names, path: res.canonical.path },
        ])}
      />
      <CompareView initial={phones} verdict={{ text: res.verdict?.verdict ?? null, winnerId: res.winner_id }} />
      <ComparePageRest path={res.canonical.path} />
    </Page>
  )
}
