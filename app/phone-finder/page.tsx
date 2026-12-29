import type { Metadata } from 'next'
import Link from 'next/link'
import FinderClient from '@/app/components/finder/FinderClient'
import GuideCards from '@/app/components/guide/GuideCards'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import { QuestionList } from '@/app/components/shared/Fold'
import Page from '@/app/components/shared/Page'
import { getCatalog } from '@/lib/catalogServer'
import { ROUTES } from '@/lib/config'
import { findPhones } from '@/lib/finder'
import { DEFAULT_DIAL_VALUE } from '@/lib/priceTiers'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList } from '@/lib/structuredData'

export const metadata: Metadata = buildMetadata({
  title: 'Phone Finder: Best Phones for Your Budget',
  description:
    'Set your budget, choose what matters most, and see the five phones that fit best: camera, battery life, speed, screen, size, weight, charging or folding.',
  path: ROUTES.pick,
})

const LISTS = [
  ['Best camera phones', 'camera-phones'], ['Longest battery life', 'battery-life-phones'], ['Best phones under $300', 'phones-under-300'],
  ['Best phones under $500', 'phones-under-500'], ['Best phones under $700', 'phones-under-700'],
] as const

const QUESTIONS = [
  { q: 'Which phones can the Phone Finder show?', a: 'Phones we have a price and a US, UK or German store link for. A phone you cannot buy is never suggested.' },
  { q: 'Can a phone cost more than my budget?', a: 'Yes, by up to 5%. A phone that costs a little more can be worth it, and you always see its price.' },
  { q: 'Why do I only see two phones from one brand?', a: 'So one maker cannot fill the whole list. You can see every phone from a maker on its brand page.' },
  { q: 'What if no phone fits?', a: 'Remove one choice first, then move the budget. Folding phones, for example, start much higher than normal ones.' },
]

export default async function PhoneFinderPage() {
  const initial = findPhones(await getCatalog(), DEFAULT_DIAL_VALUE)
  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Phone Finder', path: ROUTES.pick }])} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Phone Finder' }]} />
        <header className="v3-head">
          <h1 className="v3-h1">Phone Finder</h1>
          <p className="v3-lead">Move the budget, choose what matters, and see the phones that fit best.</p>
        </header>
        <FinderClient initial={initial} />
      </div>
      <section className="v3-sec">
        <div className="v3-wrap v3-two">
          <h2 className="v3-h2">Or start from a top 10 list</h2>
          <ul className="v3-rows">{LISTS.map(([label, slug]) => <li key={slug}><Link href={ROUTES.category(slug)} prefetch={false}><span><b>{label}</b></span></Link></li>)}</ul>
        </div>
      </section>
      <QuestionList title="Questions about the Phone Finder" items={QUESTIONS} />
      <GuideCards title="Not sure what matters?" slugs={['how-much-should-you-spend-on-a-phone', 'choose-a-phone-camera-by-what-you-shoot', 'how-to-read-a-phone-spec-sheet']} />
    </Page>
  )
}
