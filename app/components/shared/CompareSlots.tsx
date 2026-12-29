'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, X } from 'lucide-react'
import type { CardPhone } from '@/lib/catalogRow'
import { formatUsd } from '@/lib/price'
import { MAX_COMPARE } from '@/lib/routing'
import { tintsFor } from '@/lib/tints'
import PhotoTile from './PhotoTile'
import SearchBox from './SearchBox'

/** Up to three phones side by side. An empty place opens a search right under the row. */
export default function CompareSlots({ phones, onChange }: { phones: CardPhone[]; onChange: (phones: CardPhone[]) => void }) {
  const [adding, setAdding] = useState(false)
  const tints = tintsFor(phones.map(p => p.id))
  const empty = MAX_COMPARE - phones.length
  return (
    <div className="cs">
      <ul className="cs-row">
        {phones.map((p, i) => (
          <li key={p.id} className="cs-slot" style={{ background: tints[i].tile }}>
            <PhotoTile phone={p} color="transparent" first />
            <div>
              <Link href={p.path}>{p.display_name}</Link>
              <p>{p.overall_score != null && <span className="v3-score">{p.overall_score.toFixed(1)}</span>}{p.price_usd != null && formatUsd(p.price_usd)}</p>
            </div>
            <button type="button" className="cs-x" aria-label={`Remove ${p.display_name}`} onClick={() => onChange(phones.filter(x => x.id !== p.id))}><span><X size={18} strokeWidth={2.4} aria-hidden="true" /></span></button>
          </li>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <li key={`empty-${i}`} className="cs-slot is-empty">
            <button type="button" aria-expanded={adding} onClick={() => setAdding(true)}><span><Plus size={26} strokeWidth={2.2} aria-hidden="true" /></span>Add a phone</button>
          </li>
        ))}
      </ul>
      {adding && empty > 0 && (
        <div className="cs-add">
          <SearchBox
            key={phones.length}
            big
            autoFocus
            placeholder="Type a phone name"
            exclude={phones.map(p => p.id)}
            onPick={p => { setAdding(false); onChange([...phones, p]) }}
          />
          <button type="button" className="v3-btn is-line" onClick={() => setAdding(false)}>Cancel</button>
        </div>
      )}
    </div>
  )
}
