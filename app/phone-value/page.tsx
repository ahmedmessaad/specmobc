import type { Metadata } from 'next'
import Link from 'next/link'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import { QuestionList } from '@/app/components/shared/Fold'
import Page from '@/app/components/shared/Page'
import ValueClient from '@/app/components/value/ValueClient'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList } from '@/lib/structuredData'

export const metadata: Metadata = buildMetadata({
  title: 'Phone Value: What Is Your Used Phone Worth?',
  description: 'Pick your phone, say what condition it is in, and get a rough range for what it is worth used. Free, with no account.',
  path: ROUTES.value,
})

const QUESTIONS = [
  { q: 'How is the range worked out?', a: 'We start from the price of the phone new, then take off a share for the screen, body, battery and anything that does not work. The better the condition, the less comes off.' },
  { q: 'Is this an offer to buy my phone?', a: 'No. We do not buy phones. It is a rough guide to check an offer or to set a price.' },
  { q: 'Why can a shop or buyer offer less?', a: 'Offers change with demand, country, season and how long ago the phone came out. Compare two or three before you sell.' },
  { q: 'What should I do before I sell?', a: 'Back up your photos, sign out of your Apple or Google account, remove the SIM or eSIM, then reset the phone to factory settings.' },
]

export default function PhoneValuePage() {
  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Phone Value', path: ROUTES.value }])} />
      <div className="v3-wrap">
        <Crumbs items={[{ name: 'Phone Value' }]} />
        <header className="v3-head">
          <h1 className="v3-h1">Phone Value</h1>
          <p className="v3-lead">See roughly what your used phone is worth. Choose it, then tell us its condition.</p>
          <p className="v3-small">Looking for a new one instead? <Link href={ROUTES.pick}>Open Phone Finder</Link></p>
        </header>
        <ValueClient />
      </div>
      <QuestionList title="Questions about Phone Value" items={QUESTIONS} />
    </Page>
  )
}
