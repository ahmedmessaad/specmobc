'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import PhoneCard from '@/app/components/shared/PhoneCard'
import SearchBox from '@/app/components/shared/SearchBox'
import { loadCatalog, searchCatalog } from '@/lib/catalog'
import type { CatalogPhone } from '@/lib/catalogRow'
import { ROUTES } from '@/lib/config'
import { resolveSearchIntent } from '@/lib/searchIntent'
import { tintsFor } from '@/lib/tints'

const MAX = 60

export default function SearchResults() {
  const q = useSearchParams().get('q')?.trim() ?? ''
  const [all, setAll] = useState<CatalogPhone[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => { loadCatalog().then(setAll).catch(() => setFailed(true)) }, [])

  const hits = all ? searchCatalog(all, q, MAX) : []
  const intent = resolveSearchIntent(q)
  const message = !q ? 'Type a phone or a brand.'
    : failed ? 'Search could not load. Check your connection and reload the page.'
      : !all ? 'Searching'
        : hits.length ? `${hits.length === MAX ? `The first ${MAX}` : hits.length} phone${hits.length === 1 ? '' : 's'}`
          : 'No phone with that name. Check the spelling, or try only the brand or the model.'

  return (
    <div className="v3-wrap">
      <header className="v3-head">
        <h1 className="v3-h1">{q ? `Results for "${q}"` : 'Search phones'}</h1>
        <p className="v3-lead" role="status">{message}</p>
        <div className="sr-box"><SearchBox big /></div>
      </header>
      {intent && <p><Link href={intent.href} className="v3-btn">{intent.label}</Link></p>}
      {hits.length > 0 && <ul className="pcs">{hits.map(p => <PhoneCard key={p.id} phone={p} color={tintsFor([p.id])[0].tile} />)}</ul>}
      {all && q && !hits.length && (
        <ul className="hm-needs">
          <li><Link href={ROUTES.pick}>Phone Finder</Link></li>
          <li><Link href={ROUTES.best}>Best phones</Link></li>
          <li><Link href={ROUTES.brands}>All brands</Link></li>
        </ul>
      )}
    </div>
  )
}
