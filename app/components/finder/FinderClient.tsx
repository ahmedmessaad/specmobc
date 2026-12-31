'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import BudgetSlider, { budgetText } from '@/app/components/shared/BudgetSlider'
import { LiveBuyButton } from '@/app/components/shared/BuyButton'
import PhotoTile from '@/app/components/shared/PhotoTile'
import Price from '@/app/components/shared/Price'
import { analytics } from '@/lib/analytics'
import { loadCatalog } from '@/lib/catalog'
import type { CatalogPhone } from '@/lib/catalogRow'
import { ROUTES } from '@/lib/config'
import { MAX_PRIORITIES, PRIORITIES, findPhones, priorityOf, reasonFor, strongAndWeak, type FinderResult, type PriorityId } from '@/lib/finder'
import { DEFAULT_DIAL_VALUE, clampDial, getPriceTier, isPriceTierId } from '@/lib/priceTiers'
import { tintsFor } from '@/lib/tints'

/** Reads the address, including the forms older links and the search box use. */
function readAddress(): { budget: number; wanted: PriorityId[] } {
  const q = new URLSearchParams(window.location.search)
  const tier = q.get('tier')
  const asked = Number(q.get('budget'))
  const budget = asked > 0 ? asked : isPriceTierId(tier) ? getPriceTier(tier).max ?? 1500 : DEFAULT_DIAL_VALUE
  const wanted = (q.get('p') ?? q.get('priority') ?? '').split(',').flatMap(v => priorityOf(v) ?? [])
  return { budget: clampDial(budget), wanted: [...new Set(wanted)].slice(0, MAX_PRIORITIES) }
}

export default function FinderClient({ initial }: { initial: FinderResult }) {
  const [budget, setBudget] = useState(DEFAULT_DIAL_VALUE)
  const [wanted, setWanted] = useState<PriorityId[]>([])
  const [all, setAll] = useState<CatalogPhone[] | null>(null)
  const [failed, setFailed] = useState(false)
  const touched = useRef(false)

  useEffect(() => {
    const from = readAddress()
    setBudget(from.budget)
    setWanted(from.wanted)
    loadCatalog().then(setAll).catch(() => setFailed(true))
  }, [])

  const untouched = budget === DEFAULT_DIAL_VALUE && !wanted.length
  const { phones, widened } = all ? findPhones(all, budget, wanted) : untouched ? initial : { phones: [], widened: false }
  const [top, ...others] = phones
  const tints = tintsFor(phones.map(p => p.id))
  const wantedKey = wanted.join(',')
  const found = phones.length

  // The address follows the choices, so a result can be shared or reloaded.
  useEffect(() => {
    if (!touched.current) return
    const timer = setTimeout(() => {
      const q = new URLSearchParams({ budget: String(budget), ...(wantedKey && { p: wantedKey }) })
      window.history.replaceState(null, '', `${ROUTES.pick}?${q}`)
      analytics.pickComplete({ priorities: wantedKey, result_count: found, max_price: budget })
    }, 600)
    return () => clearTimeout(timer)
  }, [budget, wantedKey, found])

  const change = (fn: () => void) => {
    if (!touched.current) { touched.current = true; analytics.pickStart() }
    fn()
  }
  const toggle = (id: PriorityId) => change(() => setWanted(w => (w.includes(id) ? w.filter(x => x !== id) : w.length < MAX_PRIORITIES ? [...w, id] : w)))
  const words = top ? strongAndWeak(top) : null

  return (
    <div className="fd">
      <section className="fd-set" aria-label="Your choices">
        <p className="fd-label">Your budget</p>
        <p className="fd-value" aria-live="polite">{budgetText(budget)}</p>
        <BudgetSlider value={budget} onChange={v => change(() => setBudget(v))} />
        <p className="fd-label" id="fd-want">What matters most? <span>Choose up to {MAX_PRIORITIES}</span></p>
        <div className="fd-chips" role="group" aria-labelledby="fd-want">
          {PRIORITIES.map(p => (
            <button key={p.id} type="button" className="v3-chip" aria-pressed={wanted.includes(p.id)} disabled={!wanted.includes(p.id) && wanted.length >= MAX_PRIORITIES} onClick={() => toggle(p.id)}>{p.label}</button>
          ))}
        </div>
      </section>

      <section className="fd-out" aria-label="Best phones for you">
        {widened && <p className="fd-note">Nothing sits right at your budget, so these cost a little less.</p>}
        {top ? (
          <>
            <article className="fd-top" style={{ background: tints[0].pale }}>
              <Link href={top.path} tabIndex={-1} aria-hidden="true"><PhotoTile phone={top} color={tints[0].tile} first /></Link>
              <div>
                <p className="fd-label">Best match</p>
                <h2><Link href={top.path}>{top.display_name}</Link></h2>
                <p className="fd-num">{top.overall_score != null && <span className="v3-score">{top.overall_score.toFixed(1)}</span>}<Price usd={top.price_usd} /></p>
                {words?.good && <p>{words.good} {words.bad}</p>}
                <p className="fd-old"><Link href={ROUTES.value} prefetch={false}>What is your old phone worth?</Link></p>
                <div className="fd-act"><LiveBuyButton phone={top} location="finder_top" /><Link href={top.path} className="v3-btn is-line">See the phone</Link></div>
              </div>
            </article>
            {others.length > 0 && (
              <ol className="fd-more" start={2}>
                {others.map((p, i) => (
                  <li key={p.id}>
                    <PhotoTile phone={p} color={tints[i + 1].tile} />
                    <div>
                      <h3 className="v3-h3"><Link href={p.path} prefetch={false}>{p.display_name}</Link></h3>
                      <p>{p.overall_score != null && <span className="v3-score">{p.overall_score.toFixed(1)}</span>}<Price usd={p.price_usd} /></p>
                      <p className="v3-small">{reasonFor(p, wanted)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <p className="v3-small fd-guide">Prices are a guide. The store shows the real one.</p>
            {phones.length > 1 && <Link className="v3-btn is-line fd-all" prefetch={false} href={ROUTES.comparePair(...phones.slice(0, 3).map(p => p.full_slug))}>Compare the top {Math.min(3, phones.length)}</Link>}
          </>
        ) : (
          <p className="fd-none" role="status">
            {failed ? 'The phones could not load. Check your connection and reload the page.' : !all && !untouched ? 'Finding phones' : 'No phone we can recommend fits these choices. Move the budget, or remove one choice.'}
          </p>
        )}
      </section>
    </div>
  )
}
