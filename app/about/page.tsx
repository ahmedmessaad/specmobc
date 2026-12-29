// app/about/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import CompanyShell from '@/app/components/company/CompanyShell'
import { Section, Rows, Row } from '@/app/components/company/Prose'
import { ROUTES, SITE_URL, CONTACT_EMAIL } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'About Specmob: Phone Comparison and Buying Help',
  description:
    'What Specmob does, where its phone data and prices come from, and how to reach us. No sponsored picks.',
  path: ROUTES.about,
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About Specmob',
  url: `${SITE_URL}/about`,
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'About Specmob', item: `${SITE_URL}/about` },
    ],
  },
}

const TOC = [
  { id: 'tools', label: 'What you can do here' },
  { id: 'data', label: 'Where the facts come from' },
  { id: 'money', label: 'How the site earns money' },
  { id: 'contact', label: 'Contact' },
]

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CompanyShell
        current="about"
        title="About Specmob"
        toc={TOC}
        breadcrumbSchema={false}
        lede={
          <p className="v3-lead">
            Specmob helps you choose a phone. Compare up to three side by side, set a budget and see what fits, or start from a top 10 list.
          </p>
        }
      >
        <Section id="tools" title="What you can do here">
          <Rows>
            <Row title="Compare" text="Put two or three phones side by side and see which one to get, and why." href={ROUTES.compare} />
            <Row title="Phone Finder" text="Set your budget, choose what matters most, and see the five phones that fit best." href={ROUTES.pick} />
            <Row title="Best phones" text="Top 10 lists for camera, battery life, gaming, size and budget." href={ROUTES.best} />
          </Rows>
        </Section>

        <Section id="data" title="Where the facts come from">
          <p><strong>Specs.</strong> They come from the makers&apos; published figures and from public phone databases. Battery hours, drop and repair classes come from the official EU energy label where a phone has one.</p>
          <p><strong>Prices.</strong> A price marked &quot;reference price&quot; is a guide only. When we have checked a price in a store, we show the day we checked it. The store&apos;s own price is always the right one.</p>
          <p><strong>What we do not do.</strong> We do not test phones by hand, and nobody can pay for a place in a list.</p>
          <p><strong>Mistakes.</strong> If a spec looks wrong, <a href={`mailto:${CONTACT_EMAIL}?subject=Correction`}>tell us</a> the phone and what is wrong, and we will check it.</p>
        </Section>

        <Section id="money" title="How the site earns money">
          <p>We do not sell phones. When you buy through a store link here, we may earn a commission. You pay the same price. See the <Link href={`${ROUTES.terms}#affiliate`}>affiliate disclosure</Link>.</p>
        </Section>

        <Section id="contact" title="Contact">
          <p>Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use the <Link href={ROUTES.contact}>contact page</Link>.</p>
        </Section>
      </CompanyShell>
    </>
  )
}
