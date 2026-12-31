'use client'

import { useState } from 'react'
import Link from 'next/link'
import CompareSlots from '@/app/components/shared/CompareSlots'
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
    <section className="v3-sec">
      <div className="v3-wrap hm-hero">
        <div className="hm-say">
          <h2 className="v3-h2">Compare phones before you buy</h2>
          <p className="v3-lead">Put up to three side by side. We tell you which one to get, and why.</p>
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
