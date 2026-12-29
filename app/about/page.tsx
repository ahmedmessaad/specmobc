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
  { id: 'tools', label: 'Tools' },
  { id: 'data', label: 'Data sources' },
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
          <>
            <p>
              Specmob is a phone comparison and buying-decision tool. We track specs, real prices, and release history across
              brands, and turn that into tools that answer one question: which phone actually fits what you need and what you
              want to spend. No sponsored picks, every ranking is driven by specs.
            </p>
            <p>
              We&apos;re not a retailer and we don&apos;t sell phones directly. When you follow a &quot;Buy&quot; link from
              Specmob to a retailer, we may earn a commission at no extra cost to you. See our{' '}
              <Link href="/terms#affiliate">Affiliate disclosure</Link> for details.
            </p>
          </>
        }
      >
      <Section
        id="tools"
        title="Tools"
      >
        <p>Beyond browsing and comparing, Specmob has a few purpose-built tools.</p>
        <Rows>
          <Row
            title="Phone Finder"
            text="Set a budget and pick 2 to 3 priorities, and we rank the top 5 matching phones."
            href={ROUTES.pick}
          />
          <Row
            title="Compare"
            text="Put up to 3 phones side by side with every spec, a written verdict, and a category-by-category winner breakdown."
            href={ROUTES.compare}
          />
          <Row
            title="Trade-in value"
            text="Get an estimated resale range for a phone you own based on its condition, battery health and functional state, plus what you could upgrade to with that value."
            href={ROUTES.tradein}
          />
        </Rows>
      </Section>

      <Section
        id="data"
        title="Data sources"
      >
        <p>
          <strong>Specifications.</strong>{' '}
          Phone specs — dimensions, display, camera, chipset, battery,
          connectivity, and more — are aggregated from publicly
          available manufacturer specifications and established
          phone-database sources, then normalized into a consistent
          structure so every phone can be compared apples-to-apples
          regardless of brand.
        </p>

        <p>
          <strong>Pricing.</strong> We record
          retailer prices per phone and per region where available.
          Prices are shown for reference and can
          lag real-world changes — always confirm the final price on the
          retailer&apos;s page before buying.
        </p>

        <p>
          <strong>
            Known limitations.
          </strong>{' '}
          Specs data can occasionally contain scraping artifacts or gaps,
          especially for newly released or less mainstream phones. We
          run automated repair checks on known problem fields, but if you
          spot something that looks clearly wrong, flagging it via{' '}
          <a
            href="#contact"
          >
            Contact
          </a>{' '}
          helps us fix it faster than we&apos;d catch it ourselves.
        </p>

        <p>
          <strong>
            Data freshness.
          </strong>{' '}
          Not every field refreshes on the same interval — stable data
          (specs, brand info) is cached longer than time-sensitive data
          (prices, trending rankings), so different parts of a page may
          reflect slightly different snapshot times.
        </p>
      </Section>

      <Section
        id="contact"
        title="Contact"
      >
        <p>
          Corrections, feedback, or business inquiries — the fastest
          route is our{' '}
          <Link
            href={ROUTES.contact}
          >
            Contact page
          </Link>
          , which routes each type of message correctly. Or email
          directly:{' '}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
          >
            {CONTACT_EMAIL}
          </a>
        </p>

        <p>
          For data corrections specifically, including the phone
          name/model and what looks wrong speeds things up a lot.
        </p>

        <p className="co-fine">
          We aim to respond within a few business days.
        </p>
      </Section>
      </CompanyShell>
    </>
  )
}
