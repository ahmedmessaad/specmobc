import type { Metadata } from 'next'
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
      <ComparePageRest title="Popular comparisons" />
    </Page>
  )
}
