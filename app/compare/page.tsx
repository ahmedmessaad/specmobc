import type { Metadata } from 'next'
import Link from 'next/link'
import ComparePageRest from '@/app/components/compare/ComparePageRest'
import CompareView from '@/app/components/compare/CompareView'
import JsonLd from '@/app/components/JsonLd'
import Page from '@/app/components/shared/Page'
import { ROUTES } from '@/lib/config'
import { OG_IMAGES, buildMetadata } from '@/lib/seo'
import { buildBreadcrumbList } from '@/lib/structuredData'

export const metadata: Metadata = buildMetadata({
  title: 'Compare Phones: Up to 3 Side by Side',
  description: 'Compare two or three phones side by side. See which one to get and why, then every difference in camera, battery, size, speed and price.',
  path: ROUTES.compare,
  image: OG_IMAGES.default,
})

export default function ComparePage() {
  return (
    <Page>
      <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: 'Compare', path: ROUTES.compare }])} />
      <CompareView initial={[]} />
      <section className="v3-sec">
        <div className="v3-wrap v3-two">
          <h2 className="v3-h2">How we choose the winner</h2>
          <div className="cp-how">
            <p>The phone with the higher Specmob score wins. A difference under 0.3 is close, and we say so.</p>
            <p>Each row in the table marks the best phone. We do not mark a winner for megapixels, battery size or screen size, because a bigger number does not mean a better phone.</p>
            <p>Price is not part of the score. <Link href={ROUTES.methodology}>How we score</Link></p>
          </div>
        </div>
      </section>
      <ComparePageRest title="Popular comparisons" />
    </Page>
  )
}
