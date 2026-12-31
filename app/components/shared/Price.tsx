'use client'

import { approxPrice, formatUsd } from '@/lib/price'
import { useRegion } from '@/lib/regionStore'

/** One price: in the visitor's own currency when that is not dollars. */
export default function Price({ usd }: { usd: number | null | undefined }) {
  const { region, rates } = useRegion()
  const local = approxPrice(usd, region, rates)
  return <span className="v3-price"><b>{local ?? (usd != null ? formatUsd(usd) : 'No price yet')}</b></span>
}
