import type { Metadata } from 'next'
import ComparePageRest from '@/app/components/compare/ComparePageRest'
import Page from '@/app/components/shared/Page'
import PairLoader from './PairLoader'

// Shell for comparisons without a static file. The Worker serves it at /compare/<pair>.
export const metadata: Metadata = { title: 'Compare phones', robots: { index: false, follow: true } }

export default function CompareViewPage() {
  return <Page><PairLoader /><ComparePageRest title="Popular comparisons" /></Page>
}
