'use client'

import { approxPrice } from '@/lib/price'
import { useRegion } from '@/lib/regionStore'

const style = { display: 'block', fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 500, letterSpacing: 0, color: 'var(--text-2)' } as const

/** The US price in the visitor's currency, for example "about CA$1,370". Nothing for US visitors. */
export default function ApproxPrice({ usd }: { usd: number | null | undefined }) {
  const { region, rates } = useRegion()
  const text = approxPrice(usd, region, rates)
  return text ? <small style={style}>{text}</small> : null
}
