// app/contact/page.tsx
import CompanyShell from '@/app/components/company/CompanyShell'
import { Section, P, Rows, Row } from '@/app/components/company/Prose'
import { CONTACT_EMAIL, ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'

export const metadata = buildMetadata({
  title: 'Contact Specmob: Corrections, Feedback and Business',
  description: 'Report a wrong spec or price, send feedback, ask a business question or send a correction.',
  path: ROUTES.contact,
})

const CONTACT_REASONS = [
  { label: 'Incorrect or outdated specs', subject: 'Data correction' },
  { label: 'Something is broken', subject: 'Bug report' },
  { label: 'Feature request or suggestion', subject: 'Feedback' },
  { label: 'Business or partnership', subject: 'Business inquiry' },
] as const

const TOC = [
  { id: 'write', label: 'Write to us' },
] as const

function mailto(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
}

function contactJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Specmob',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
    },
  }
}

export default function ContactPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd()) }} />
      <CompanyShell
        current="contact"
        title="Contact Specmob"
        toc={TOC}
        lede={
          <>
            <p className="v3-lead">A wrong spec, a bug, feedback or a business question. Pick the closest topic or write to us directly.</p>
            <p>Including the phone name and what looks wrong makes corrections much faster.</p>
          </>
        }
      >
        <Section id="write" title="Write to us">
          <P>
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or start from a topic:
          </P>
          <Rows>
            {CONTACT_REASONS.map(reason => (
              <Row key={reason.subject} title={reason.label} href={mailto(reason.subject)} />
            ))}
          </Rows>
          <P>
            Business and partnership messages never affect rankings or scores. Looking to help keep the site running?{' '}
            <a href={ROUTES.fund}>Fund Specmob</a>.
          </P>
        </Section>

      </CompanyShell>
    </>
  )
}
