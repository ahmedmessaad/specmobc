'use client'

import { useState } from 'react'
import Link from 'next/link'
import CompareSlots from '@/app/components/shared/CompareSlots'
import SearchBox from '@/app/components/shared/SearchBox'
import type { CardPhone } from '@/lib/catalogRow'
import { useCompare } from '@/lib/compareStore'
import { ROUTES } from '@/lib/config'

/** Starts with three well-known phones. As soon as the visitor chooses their own, those take over. */
export default function HomeCompare({ starters }: { starters: CardPhone[] }) {
  const { phones, set } = useCompare()
  const [touched, setTouched] = useState(false)
  const shown = phones.length || touched ? phones : starters
  const change = (next: CardPhone[]) => { setTouched(true); set(next) }

  return (
    <section className="hm-hero">
      <div className="v3-wrap">
        <div className="hm-say">
          <h1 className="v3-h1">Compare phones before you buy</h1>
          <p className="v3-lead">Put up to three side by side. We tell you which one to get, and why.</p>
          <SearchBox big placeholder="Search for a phone" />
        </div>
        <div className="hm-go">
          <CompareSlots phones={shown} onChange={change} />
          {shown.length >= 2
            ? <Link href={ROUTES.comparePair(...shown.map(p => p.full_slug))} className="v3-btn">Compare these {shown.length} phones</Link>
            : <p className="hm-hint">Add {shown.length ? 'one more phone' : 'two phones'} to compare.</p>}
        </div>
      </div>
    </section>
  )
}
