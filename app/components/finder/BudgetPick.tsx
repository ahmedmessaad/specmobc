'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import BudgetSlider, { budgetText } from '@/app/components/shared/BudgetSlider'
import CompareButton from '@/app/components/shared/CompareButton'
import PhotoTile from '@/app/components/shared/PhotoTile'
import Price from '@/app/components/shared/Price'
import { loadCatalog } from '@/lib/catalog'
import type { CatalogPhone } from '@/lib/catalogRow'
import { ROUTES } from '@/lib/config'
import { findPhones, strongAndWeak } from '@/lib/finder'
import { DEFAULT_DIAL_VALUE } from '@/lib/priceTiers'
import { tintsFor } from '@/lib/tints'

/** The short finder on the home page: move the budget and the phone changes. */
export default function BudgetPick({ first }: { first: CatalogPhone }) {
  const [budget, setBudget] = useState(DEFAULT_DIAL_VALUE)
  const [all, setAll] = useState<CatalogPhone[] | null>(null)
  const [moved, setMoved] = useState(false)

  useEffect(() => { if (moved && !all) loadCatalog().then(setAll).catch(() => {}) }, [moved, all])

  const phone = all && moved ? findPhones(all, budget, [], 1).phones[0] : budget === DEFAULT_DIAL_VALUE ? first : undefined
  const tint = tintsFor([phone?.id ?? first.id])[0]
  const { good } = phone ? strongAndWeak(phone) : { good: null }

  return (
    <div className="bp" style={{ background: tint.pale }}>
      <div className="bp-set">
        <p className="bp-label">Your budget</p>
        <p className="bp-value" aria-live="polite">{budgetText(budget)}</p>
        <BudgetSlider value={budget} onChange={v => { setMoved(true); setBudget(v) }} />
        <Link href={`${ROUTES.pick}?budget=${budget}`} className="bp-more">Choose what matters in Phone Finder</Link>
      </div>
      {phone ? (
        <div className="bp-phone">
          <Link href={phone.path} tabIndex={-1} aria-hidden="true"><PhotoTile phone={phone} color={tint.tile} /></Link>
          <div>
            <h3><Link href={phone.path}>{phone.display_name}</Link></h3>
            <p className="bp-num">{phone.overall_score != null && <span className="v3-score">{phone.overall_score.toFixed(1)}</span>}<Price usd={phone.price_usd} /></p>
            {good && <p>{good}</p>}
            <div className="bp-act"><Link href={phone.path} className="v3-btn">See the phone</Link><CompareButton phone={phone} /></div>
          </div>
        </div>
      ) : <p className="bp-none" role="status">{moved && !all ? 'Finding a phone' : 'No phone we can recommend at this price. Move the budget a little.'}</p>}
    </div>
  )
}
