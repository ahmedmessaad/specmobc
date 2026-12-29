import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import GuideBody from '@/app/components/guide/GuideBody'
import Crumbs from '@/app/components/shared/Crumbs'
import Page from '@/app/components/shared/Page'
import { ROUTES, SITE_NAME, SITE_URL } from '@/lib/config'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import { GUIDES, getGuide, plain, readMinutes } from '@/lib/guides'
import { guideImage } from '@/lib/guides/images'
import { buildMetadata } from '@/lib/seo'
import { TEAM } from '@/lib/team'
import { listOf } from '@/lib/guides/lists'

export const dynamicParams = false

export function generateStaticParams() {
  return GUIDES.map(g => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = getGuide((await params).slug)
  if (!guide) return {}
  return buildMetadata({
    title: guide.metaTitle,
    description: guide.description,
    path: GUIDE_ROUTES.article(guide.slug),
    type: 'article',
    image: guideImage(guide.slug)?.src,
    imageAlt: guideImage(guide.slug)?.alt,
  })
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug)
  if (!guide) notFound()

  const author = TEAM[0]
  const list = listOf(guide.slug)
  const image = guideImage(guide.slug)
  const url = `${SITE_URL}${GUIDE_ROUTES.article(guide.slug)}`
  const toc = guide.blocks.flatMap(b => (b.t === 'h2' ? [{ id: b.id, label: b.text }] : []))
  const related = guide.related.map(getGuide).filter((g): g is NonNullable<typeof g> => g !== null)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      ...(image ? { image: [`${SITE_URL}${image.src}`] } : {}),
      mainEntityOfPage: url,
      datePublished: guide.published,
      dateModified: guide.updated,
      author: { '@type': 'Person', name: author.name, url: author.links.find(l => l.label === 'Portfolio')?.url },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}${GUIDE_ROUTES.index}` },
        { '@type': 'ListItem', position: 3, name: guide.title, item: url },
      ],
    },
  ]

  return (
    <Page>
      {jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Guides', path: GUIDE_ROUTES.index }, { name: plain(guide.title) }]} />
        <header className={`gd-head${image ? '' : ' is-plain'}`}>
          <div>
            <h1 className="v3-h1">{guide.title}</h1>
            <p className="v3-lead">{guide.lede}</p>
            <p className="gd-by">By <b>{author.name}</b>, updated {formatDate(guide.updated)}. {readMinutes(guide)} min read.</p>
          </div>
          {image && (
            <figure>
              <img src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" decoding="async" />
              <figcaption>Photo by <a href={image.photographerUrl} target="_blank" rel="noopener noreferrer">{image.photographer}</a> on <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">Unsplash</a></figcaption>
            </figure>
          )}
        </header>
        <div className="gd-cols">
          <nav className="gd-toc" aria-label="On this page">
            <h2>On this page</h2>
            <ul>{toc.map(item => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul>
          </nav>
          <article className="gd-body">
            <section className="gd-short">
              <h2>The short answer</h2>
              <ul>{guide.takeaways.map(t => <li key={t}>{t}</li>)}</ul>
            </section>
            <GuideBody blocks={guide.blocks} />
          </article>
        </div>
      </div>
      <section className="v3-sec">
        <div className="v3-wrap v3-two">
          <h2 className="v3-h2">What to do next</h2>
          <ul className="v3-rows">
            <li><Link href={ROUTES.category(list.slug)}><span><b>{list.label}</b>Our top 10 list</span></Link></li>
            <li><Link href={ROUTES.pick}><span><b>Phone Finder</b>Set a budget and see the phones that fit</span></Link></li>
            {related.slice(0, 2).map(g => <li key={g.slug}><Link prefetch={false} href={GUIDE_ROUTES.article(g.slug)}><span><b>{g.title}</b>Guide</span></Link></li>)}
          </ul>
        </div>
      </section>
    </Page>
  )
}
