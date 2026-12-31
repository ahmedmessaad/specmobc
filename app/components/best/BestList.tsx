'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import BuyButton from '@/app/components/shared/BuyButton'
import CompareButton from '@/app/components/shared/CompareButton'
import PhotoTile from '@/app/components/shared/PhotoTile'
import Price from '@/app/components/shared/Price'
import { analytics } from '@/lib/analytics'
import { trackPageView } from '@/lib/events'
import { strongAndWeak } from '@/lib/finder'
import { tintsFor } from '@/lib/tints'
import type { BuyOfferInfo, CategoryPhone } from '@/lib/types'

const SORTS: { id: string; label: string; get?: (p: CategoryPhone) => number | null; low?: boolean }[] = [
  { id: 'list', label: 'Our order' },
  { id: 'price', label: 'Lowest price', get: p => p.price_usd, low: true },
  { id: 'camera', label: 'Camera', get: p => p.camera_score },
  { id: 'battery', label: 'Battery', get: p => p.battery_score },
  { id: 'speed', label: 'Speed', get: p => p.performance_score },
  { id: 'light', label: 'Lightest', get: p => p.weight_g, low: true },
]

/** The number each list is ordered by is the one shown large. */
function headline(slug: string, p: CategoryPhone): { value: string; label: string } | null {
  if (slug.startsWith('fast-charging')) return p.fast_charging_w ? { value: `${p.fast_charging_w} W`, label: 'wired charging' } : null
  const part = slug.startsWith('camera') ? { score: p.camera_score, label: 'for camera' }
    : slug.startsWith('battery') ? { score: p.battery_score, label: 'for battery' }
      : slug.startsWith('gaming') ? { score: p.performance_score, label: 'for speed' }
        : { score: p.overall_score, label: 'out of 10' }
  return part.score != null ? { value: part.score.toFixed(1), label: part.label } : null
}

export default function BestList({ slug, path, phones, buy }: { slug: string; path: string; phones: CategoryPhone[]; buy: Record<number, BuyOfferInfo | undefined> }) {
  const [sort, setSort] = useState('list')
  const tints = tintsFor(phones.map(p => p.id))

  useEffect(() => { analytics.categoryView(slug); trackPageView('category', path) }, [slug, path])

  const rows = useMemo(() => {
    const by = SORTS.find(s => s.id === sort)
    const list = phones.map((phone, i) => ({ phone, rank: i + 1 }))
    if (!by?.get) return list
    const value = by.get
    return list.sort((a, b) => {
      const [x, y] = [value(a.phone), value(b.phone)]
      if (x == null || y == null) return Number(x == null) - Number(y == null)
      return (by.low ? x - y : y - x) || a.rank - b.rank
    })
  }, [phones, sort])

  return (
    <>
      <div className="v3-chips" role="group" aria-label="Sort by">
        <span>Sort by</span>
        {SORTS.map(s => <button key={s.id} type="button" className="v3-chip" aria-pressed={sort === s.id} onClick={() => setSort(s.id)}>{s.label}</button>)}
      </div>
      <ol className="bl">
        {rows.map(({ phone, rank }, i) => {
          const top = headline(slug, phone)
          const summary = phone.summary ?? strongAndWeak({ camera: phone.camera_score, speed: phone.performance_score, battery: phone.battery_score, screen: phone.display_score, build: phone.build_score }).good
          const facts = [
            ['Camera', phone.camera_score?.toFixed(1)], ['Battery', phone.battery_score?.toFixed(1)], ['Speed', phone.performance_score?.toFixed(1)],
            ['Weight', phone.weight_g ? `${phone.weight_g} g` : null],
          ].filter((f): f is [string, string] => !!f[1])
          return (
            <li key={phone.id}>
              <Link href={phone.path} className="bl-pic" tabIndex={-1} aria-hidden="true"><PhotoTile phone={phone} color={tints[rank - 1].tile} first={i < 2} /></Link>
              <div className="bl-name">
                <p className="bl-rank">Number {rank}</p>
                <h2><Link href={phone.path}>{phone.display_name}</Link></h2>
                {top && <p className="bl-score"><span className="v3-score">{top.value}</span>{top.label}</p>}
              </div>
              <div className="bl-why">
                {summary && <p>{summary}</p>}
                <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
              <div className="bl-act">
                <div>
                  <Price usd={phone.price_usd} />
                  {phone.price_basis === 'placeholder' && <p className="v3-small">Reference price</p>}
                </div>
                <BuyButton phone={phone} buy={buy[phone.id]} location="category_rank" />
                <CompareButton phone={phone} className="v3-quiet" />
              </div>
            </li>
          )
        })}
      </ol>
    </>
  )
}
