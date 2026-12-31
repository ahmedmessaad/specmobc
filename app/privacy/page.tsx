// app/privacy/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACT_EMAIL, ROUTES, SITE_URL } from '@/lib/config'
import JsonLd from '@/app/components/JsonLd'
import { buildMetadata } from '@/lib/seo'
import { buildWebPage } from '@/lib/structuredData'
import CompanyShell from '@/app/components/company/CompanyShell'
import { H2, P, Bullets } from '@/app/components/company/Prose'

export const metadata: Metadata = buildMetadata({
  title: 'Privacy Policy: What Specmob Collects and Why',
  description: 'What data Specmob collects, why it is collected, how long it is kept, and what choices you have. No account is required to use Specmob.',
  path: ROUTES.privacy,
})

const EFFECTIVE_DATE = 'August 1, 2026'
const LAST_UPDATED = 'January 1, 2027'
const LAST_UPDATED_ISO = '2027-01-01'

const SECTIONS = [
  { id: 's1', label: '1. Information we collect' },
  { id: 's2', label: '2. What we don\u2019t do' },
  { id: 's3', label: '3. Third-party services' },
  { id: 's4', label: '4. Data retention' },
  { id: 's5', label: '5. Children\u2019s privacy' },
  { id: 's6', label: '6. Your choices' },
  { id: 's7', label: '7. Changes to this policy' },
  { id: 's8', label: '8. Contact' },
]

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={buildWebPage('WebPage', 'Privacy policy', ROUTES.privacy, 'What data Specmob collects, why it is collected, how long it is kept, and what choices you have. No account is required to use Specmob.', { dateModified: LAST_UPDATED_ISO })} />
    <CompanyShell
      current="privacy"
      title="Privacy policy"
      toc={SECTIONS}
      meta={<>Effective {EFFECTIVE_DATE}. Last updated {LAST_UPDATED}.</>}
      lede={
        <p>
            Specmob (&quot;we,&quot; &quot;our,&quot; &quot;us&quot;) operates {SITE_URL.replace(/^https?:\/\//, '')} (the &quot;Service&quot;). This policy
            explains what data we collect, why, and what choices you have. We don&apos;t require an account
            to use Specmob, and we&apos;ve kept data collection to what&apos;s actually needed to run the site and
            keep it free.
          </p>
      }
    >
      <section>
        <H2 id="s1">1. Information we collect</H2>
        <P><strong>Automatically collected data.</strong> When you use Specmob, our servers log standard technical information for every request: IP address, browser/device type, pages visited, timestamps, and a request identifier used for debugging. This keeps the service running, secure, and performant (including rate-limiting to prevent abuse), and isn&apos;t linked to a named individual.</P>
        <P><strong>Usage events.</strong> We record anonymous events such as page views, which phone pairs are viewed together on compare pages, and which in-page links are clicked. Each event carries a randomly generated, hashed session identifier that is not linked to your identity and does not contain your IP address. We use these counts to show popular comparisons and to improve navigation.</P>
        <P><strong>Region.</strong> We use your approximate country or region to decide which retailer offers and currency to show. It is not linked to a named individual.</P>
        <P><strong>View activity.</strong> When you view a phone&apos;s detail page, we log that a view occurred for that phone. This is used in aggregate to understand which phones people are interested in (for example, to choose popular comparisons). It isn&apos;t tied to a user account or profile, since Specmob doesn&apos;t have accounts.</P>
        <p>
          <strong>Cookies and local storage.</strong> Specmob may use cookies or browser local storage for:
        </p>
        <Bullets items={[
          'Remembering the phones you are comparing and your country, stored in your browser only, not on our servers',
          'A random session identifier, kept in session storage for the visit, used for the anonymous usage events described above',
          'Remembering your consent choice, where a consent message is shown (visitors in the European Economic Area, the United Kingdom and Switzerland)',
          'Affiliate link tracking, so retailers can attribute a purchase to Specmob when you click through',
        ]} />
        <P><strong>Advertising cookies.</strong> We show no ads today. If we add them, we will update this page and ask for your consent where the law requires it before any advertising cookie is set.</P>
        <P>You can disable cookies in your browser at any time; some personalization features (like a saved comparison) simply won&apos;t persist without them.</P>
        <P><strong>Information you provide directly.</strong> If you contact us by email, we receive whatever you choose to include in that message. We use it only to respond to you.</P>
      </section>

      <section>
        <H2 id="s2">2. What we don&apos;t do</H2>
        <Bullets items={[
          'We do not require account registration to browse, compare, or search phones.',
          'We do not sell your personal data to third parties.',
          'We do not send your browsing activity, budget or priorities to any AI provider.',
        ]} />
      </section>

      <section>
        <H2 id="s3">3. Third-party services</H2>
        <p>Specmob uses or may use:</p>
        <Bullets items={[
          <><strong>Affiliate programs</strong> (such as Amazon Associates): when you click a &quot;Buy&quot; or &quot;Where to Buy&quot; link, you leave Specmob and that retailer&apos;s own privacy policy applies to your activity on their site.</>,
          <><strong>Hosting and data storage</strong>: the website is hosted on Cloudflare, the API on Render, the database on Neon and phone photos on Supabase. These providers process requests on our behalf.</>,
          <><strong>Analytics</strong> (Google Analytics): used in aggregate to understand traffic patterns and site performance. See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites or apps that use its services</a>.</>,
        ]} />
        <P>We don&apos;t control these third parties&apos; own data practices; please review their respective policies.</P>
      </section>

      <section>
        <H2 id="s4">4. Data retention</H2>
        <P>Technical request logs are retained only as long as needed for debugging and abuse prevention, then rotated out. Aggregate view-count data may be retained longer since it isn&apos;t tied to an individual.</P>
      </section>

      <section>
        <H2 id="s5">5. Children&apos;s privacy</H2>
        <P>Specmob is not directed at children under 13, and we do not knowingly collect personal information from children under 13.</P>
      </section>

      <section>
        <H2 id="s6">6. Your choices</H2>
        <Bullets items={[
          'Disable cookies via your browser settings.',
          'Where a consent message is shown, change your choice at any time using the privacy settings option the message provides, or clear this site\'s data in your browser.',
          'Contact us to ask what data, if any, we hold relating to a specific request you made (for example by IP address). As noted above, we do not maintain individual user profiles.',
        ]} />
      </section>

      <section>
        <H2 id="s7">7. Changes to this policy</H2>
        <P>We may update this policy as the site changes, for example when we add a feature. We&apos;ll update the &quot;Last updated&quot; date above when we do. Continued use of Specmob after changes means you accept the updated policy.</P>
      </section>

      <section>
        <H2 id="s8">8. Contact</H2>
        <P>
          Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or use the <Link href="/contact">Contact page</Link>. See also our <Link href="/terms">Terms of Use</Link>.
        </P>
      </section>
    </CompanyShell>
    </>
  )
}
