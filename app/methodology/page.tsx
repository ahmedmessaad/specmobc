// app/methodology/page.tsx
import type { Metadata } from 'next'
import { ROUTES } from '@/lib/config'
import { api, optional } from '@/lib/api'
import { buildMetadata } from '@/lib/seo'
import CompanyShell from '@/app/components/company/CompanyShell'
import { Section, P, Rows, Row } from '@/app/components/company/Prose'
import type { CategoryListItem } from '@/lib/types'

export const metadata: Metadata = buildMetadata({
  title: 'How We Score Phones: Smart Score and Rankings',
  description:
    'How the Specmob Smart Score is worked out: five parts, fixed weights, one scale for every phone, and how each best-of ranking is ordered.',
  path: ROUTES.methodology,
})

const TOC = [
  { id: 'smart-score', label: 'The Smart Score' },
  { id: 'rankings', label: 'Best-of rankings' },
  { id: 'prices', label: 'Prices' },
] as const

const COMPONENTS = [
  ['Camera, 25%', 'Light reaching the main sensor, optical stabilisation, telephoto zoom, ultrawide, 4K video and selfie camera. Main camera megapixels are not used.'],
  ['Performance, 25%', 'The class of the chip, in five steps, plus a small adjustment for memory on Android.'],
  ['Battery, 22%', 'Official EU energy label hours where a phone has them, plus charging speed. Without a label, hours are estimated from battery and screen size, using what labelled phones of the same brand achieve.'],
  ['Display, 16%', 'Panel type, refresh rate, peak brightness and sharpness.'],
  ['Build and support, 12%', 'Water and dust rating, EU drop and repair classes, and promised software updates.'],
] as const

const getCategories = async (): Promise<CategoryListItem[]> => (await optional(api.categories.list()))?.categories ?? []

export default async function MethodologyPage() {
  const categories = await getCategories()

  return (
    <CompanyShell
      current="methodology"
      title="How we score"
      toc={TOC}
      lede={
        <p className="v3-lead">
          Every score and ranking on Specmob is worked out from listed specifications and official EU label figures with fixed
          formulas. No AI model sets a score. We do not run hands-on tests, we do not accept payment for placement, and every
          brand is scored by the same rules.
        </p>
      }
    >
      <Section id="smart-score" title="The Smart Score">
        <P>
          The Smart Score is one number out of 10, built from five parts with fixed weights. Every phone is on the same scale,
          whatever it costs, so scores can be compared directly. Price is not part of the score.
        </P>
        <P>
          On compare pages, a difference under 0.3 is called close. When every phone has an EU label, the battery winner is the
          one with more label hours.
        </P>
        <Rows>
          {COMPONENTS.map(([name, text]) => <Row key={name} title={name} text={text} />)}
        </Rows>
        <P>
          When a figure is not published, we do not count it as zero. It is left out, or a middle value from similar phones is
          used, so a phone is not marked down for a gap in our data. A phone gets no score at all when its chip class, battery,
          screen size or main camera is unknown.
        </P>
      </Section>

      <Section id="rankings" title="Best-of rankings">
        <P>
          Each ranking uses its own formula and a limit on phones per brand, so one manufacturer cannot fill a whole list.
          Phones need a US, UK or German store link that we have checked in the last 30 days.
        </P>
        <Rows>
          {categories.map(cat => <Row key={cat.slug} title={cat.title} text={cat.description} href={cat.path} />)}
        </Rows>
        <P><a href={ROUTES.best}>Browse all rankings</a></P>
      </Section>

      <Section id="prices" title="Prices">
        <P>
          Prices are shown in US dollars. A price marked "reference price" is a guide only. A checked price shows the day we checked it. Buy buttons appear only when a retailer offer exists, and some retail links are affiliate links (see our{' '}
          <a href={`${ROUTES.terms}#affiliate`}>affiliate disclosure</a>). Affiliate relationships never change a ranking.
        </P>
        <P>
          Spotted something that looks wrong? <a href={ROUTES.contact}>Tell us</a>. Who pays for all this? See{' '}
          <a href={ROUTES.fund}>Fund Specmob</a> and <a href={ROUTES.about}>About Specmob</a>.
        </P>
      </Section>
    </CompanyShell>
  )
}
