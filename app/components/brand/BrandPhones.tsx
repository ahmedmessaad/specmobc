'use client'

import { useEffect, useMemo, useState } from 'react'
import PhoneCard from '@/app/components/shared/PhoneCard'
import type { CatalogPhone } from '@/lib/catalogRow'
import { trackPageView } from '@/lib/events'
import { tintsFor } from '@/lib/tints'

const SORTS: { id: string; label: string; get: (p: CatalogPhone) => number | null; low?: boolean }[] = [
  { id: 'new', label: 'Newest', get: p => p.released },
  { id: 'score', label: 'Highest score', get: p => p.overall_score },
  { id: 'price', label: 'Lowest price', get: p => p.price_usd, low: true },
  { id: 'camera', label: 'Camera', get: p => p.camera },
  { id: 'battery', label: 'Battery', get: p => p.battery },
]

/** Every phone of a brand is in the page, so each phone page has a link to it. */
export default function BrandPhones({ path, phones }: { path: string; phones: CatalogPhone[] }) {
  const [sort, setSort] = useState('new')
  useEffect(() => trackPageView('brand', path), [path])
  const rows = useMemo(() => {
    const by = SORTS.find(s => s.id === sort) ?? SORTS[0]
    return [...phones].sort((a, b) => {
      const [x, y] = [by.get(a), by.get(b)]
      if (x == null || y == null) return Number(x == null) - Number(y == null)
      return by.low ? x - y : y - x
    })
  }, [phones, sort])

  return (
    <>
      <div className="v3-chips" role="group" aria-label="Sort phones">
        <span>Sort by</span>
        {SORTS.map(s => <button key={s.id} type="button" className="v3-chip" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}
      </div>
      <ul className="pcs">{rows.map(p => <PhoneCard key={p.id} phone={p} color={tintsFor([p.id])[0].tile} />)}</ul>
      <p className="v3-small fd-guide">Prices are a guide. The store shows the real one.</p>
    </>
  )
}
