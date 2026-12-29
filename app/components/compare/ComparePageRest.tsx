import GuideCards from '@/app/components/guide/GuideCards'
import PairCards from '@/app/components/shared/PairCards'
import { getCatalog } from '@/lib/catalogServer'
import { ROUTES } from '@/lib/config'
import { popularPairs } from '@/lib/finder'

/** What follows every comparison: other comparisons and guides. */
export default async function ComparePageRest({ path, title = 'Compare something else' }: { path?: string; title?: string }) {
  const pairs = popularPairs(await getCatalog()).filter(pair => ROUTES.comparePair(...pair.map(p => p.full_slug)) !== path)
  return (
    <>
      <PairCards title={title} pairs={pairs.slice(0, path ? 3 : 9)} />
      <GuideCards title="Before you decide" slugs={['last-years-flagship-or-this-years-phone', 'how-to-read-a-phone-spec-sheet', 'how-long-will-a-phone-last']} />
    </>
  )
}
