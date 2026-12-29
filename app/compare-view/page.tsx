import type { Metadata } from 'next'
import GuideCards from '@/app/components/guide/GuideCards'
import PairLoader from './PairLoader'

// Shell for compare pairs without a static file. The Worker serves it at /compare/<pair>.
export const metadata: Metadata = {
  title: 'Compare phones',
  robots: { index: false, follow: true },
}

export default function CompareViewPage() {
  return (
    <PairLoader
      guides={<GuideCards title="Read before you decide" slugs={['how-to-read-a-phone-spec-sheet', 'what-a-smart-score-means', 'last-years-flagship-or-this-years-phone']} />}
    />
  )
}
