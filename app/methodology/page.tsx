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
    'How the Specmob Smart Score is worked out: an AI model rates five parts from the listed specs with a fixed rubric, on one scale for every phone.',
  path: ROUTES.methodology,
})

const TOC = [
  { id: 'smart-score', label: 'The Smart Score' },
  { id: 'rankings', label: 'Best-of rankings' },
  { id: 'prices', label: 'Prices' },
] as const

const COMPONENTS = [
  ['Camera, 25%', 'Light reaching the main sensor, optical stabilisation, telephoto zoom, video, ultrawide and selfie camera. A high megapixel number alone earns nothing.'],
  ['Performance, 25%', 'The class of the chip, with a small adjustment for memory and storage. Phones with the same chip get the same score.'],
  ['Battery, 22%', 'Official EU energy label hours and charging speed, turned into a score by a fixed table. Without a label, the model estimates the hours from battery size, screen and chip, on the same scale.'],
  ['Display, 16%', 'Panel type, refresh rate, peak brightness and sharpness.'],
  ['Build and support, 12%', 'Water and dust rating, materials, EU drop and repair classes, and promised software updates.'],
] as const

const getCategories = async (): Promise<CategoryListItem[]> => (await optional(api.categories.list()))?.categories ?? []

export default async function MethodologyPage() {
  const categories = (await getCategories()).filter(c => !c.parent)

  return (
    <CompanyShell
      current="methodology"
      title="How we score"
      toc={TOC}
      lede={
        <p className="v3-lead">
          An AI model scores every phone from its listed specifications and official EU label figures, following one fixed
          written rubric. We do not run hands-on tests, we do not accept payment for placement, and every brand is scored by
          the same rules.
        </p>
      }
    >
      <Section id="smart-score" title="The Smart Score">
        <P>
          The Smart Score is one number out of 10, built from five parts with fixed weights. Every phone is on the same scale,
          whatever it costs, so scores can be compared directly. The model is not given prices, so price is not part of the score.
        </P>
        <P>
          The same model writes the short verdict and the reasons to buy or skip a phone. We check them automatically for
          claims the specs do not support, but a mistake can still get through, so check anything that matters to you.
        </P>
        <Rows>
          {COMPONENTS.map(([name, text]) => <Row key={name} title={name} text={text} />)}
        </Rows>
        <P>
          When a figure is not published, it does not count against the phone. A phone gets no score when its chip, battery,
          screen or main camera is unknown. On compare pages, a difference under 0.3 is called close.
        </P>
      </Section>

      <Section id="rankings" title="Best-of rankings">
        <P>
          Each list is ordered by the score named below, with a limit of two phones per brand so one maker cannot fill it.
          A phone never ranks above its own newer model, and between scores within 0.1 the newer phone goes first. Phones
          need a US, UK or German store link that we have checked in the last 30 days.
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
