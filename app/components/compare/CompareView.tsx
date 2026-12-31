'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import BuyButton from '@/app/components/shared/BuyButton'
import CompareSlots from '@/app/components/shared/CompareSlots'
import Crumbs from '@/app/components/shared/Crumbs'
import { QuestionList } from '@/app/components/shared/Fold'
import PhotoTile from '@/app/components/shared/PhotoTile'
import { analytics } from '@/lib/analytics'
import { loadPhone, type ComparedPhone } from '@/lib/catalog'
import type { CardPhone } from '@/lib/catalogRow'
import { decide } from '@/lib/compare/reasons'
import { COMPARE_GROUPS, bestIn } from '@/lib/compare/rows'
import { useCompare } from '@/lib/compareStore'
import { MAX_COMPARE, ROUTES } from '@/lib/config'
import { trackCompareVisit } from '@/lib/events'
import { tintsFor } from '@/lib/tints'

interface Props {
  initial: ComparedPhone[]
  /** Set when a person wrote the verdict for exactly these phones. */
  verdict?: { text: string | null; winnerId: number | null }
}

const listText = (names: string[]) => (names.length < 2 ? names[0] ?? '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)

export default function CompareView({ initial, verdict }: Props) {
  const compare = useCompare()
  const [phones, setPhones] = useState(initial)
  const [cards, setCards] = useState<CardPhone[]>(initial.map(p => p.phone))
  const [onlyDifferent, setOnlyDifferent] = useState(false)
  const [failed, setFailed] = useState(false)
  const started = useRef(false)
  const wanted = useRef('')

  /** Shows the chosen phones at once, then fills in their facts. */
  const show = async (next: CardPhone[]) => {
    const key = next.map(p => p.id).join()
    wanted.current = key
    setCards(next)
    setFailed(false)
    compare.set(next)
    const path = next.length > 1 ? ROUTES.comparePair(...next.map(p => p.full_slug)) : ROUTES.compare
    if (window.location.pathname !== path) window.history.replaceState(null, '', path)
    document.title = next.length > 1 ? `${next.map(p => p.display_name).join(' vs ')} | Specmob` : 'Compare phones | Specmob'
    try {
      const full = await Promise.all(next.map(c => phones.find(p => p.phone.id === c.id) ?? loadPhone(c.full_slug)))
      if (wanted.current === key) setPhones(full)
    } catch {
      if (wanted.current === key) setFailed(true)
    }
  }

  // On a narrow screen the table starts with the differences only.
  useEffect(() => { if (window.matchMedia('(max-width: 820px)').matches) setOnlyDifferent(true) }, [])

  // The empty compare page picks up phones added elsewhere on the site. A comparison page fills the header count.
  useEffect(() => {
    if (!compare.ready || started.current) return
    started.current = true
    if (initial.length) compare.set(initial.map(p => p.phone))
    else if (compare.phones.length) void show(compare.phones)
  }, [compare.ready]) // eslint-disable-line react-hooks/exhaustive-deps

  const ids = phones.map(p => p.phone.id).join()
  useEffect(() => {
    if (phones.length < 2) return
    analytics.compareView(phones.map(p => p.phone))
    trackCompareVisit(phones.map(p => p.phone.id), 'direct')
  }, [ids]) // eslint-disable-line react-hooks/exhaustive-deps

  const ready = phones.length > 1 && ids === cards.map(p => p.id).join()
  const same = ids === initial.map(p => p.phone.id).join()
  const { winner, close, why, others } = decide(phones, same ? verdict?.winnerId : null)
  const tints = tintsFor(phones.map(p => p.phone.id))
  const tintOf = (p: ComparedPhone) => tints[phones.indexOf(p)]
  const text = same ? verdict?.text : null

  const groups = COMPARE_GROUPS.map(g => ({
    title: g.title,
    rows: g.rows.flatMap(row => {
      const cells = phones.map(p => row.text(p) || null)
      if (cells.every(c => !c) || (onlyDifferent && cells.every(c => c === cells[0]))) return []
      return [{ row, cells, best: bestIn(row, phones) }]
    }),
  })).filter(g => g.rows.length)

  const names = phones.map(p => p.phone.display_name)
  const cheapest = phones.every(p => p.phone.price_usd != null) ? [...phones].sort((a, b) => (a.phone.price_usd as number) - (b.phone.price_usd as number)) : []
  const hours = phones.every(p => p.phone.eu_battery_hours != null) ? [...phones].sort((a, b) => (b.phone.eu_battery_hours as number) - (a.phone.eu_battery_hours as number)) : []
  const questions = !ready ? [] : [
    winner && { q: `Which is better, the ${listText(names).replace(/ and ([^,]*)$/, ' or $1')}?`, a: `${close ? 'It is close, but the' : 'The'} ${winner.phone.display_name} comes out ahead with ${winner.phone.overall_score?.toFixed(1)} out of 10. ${why[0] ?? ''}` },
    hours.length > 1 && hours[0].phone.eu_battery_hours !== hours[1].phone.eu_battery_hours && { q: 'Which one has the longest battery life?', a: `The ${hours[0].phone.display_name}, with ${hours[0].phone.eu_battery_hours} hours per charge on the official EU label. The ${hours[1].phone.display_name} lasts ${hours[1].phone.eu_battery_hours} hours.` },
    cheapest.length > 1 && cheapest[0].phone.price_usd !== cheapest[1].phone.price_usd && { q: 'Which one costs less?', a: `The ${cheapest[0].phone.display_name}, at about $${Math.round(cheapest[0].phone.price_usd as number).toLocaleString('en-US')}. Prices change, so check the store before you order.` },
  ].filter((x): x is { q: string; a: string } => !!x)

  return (
    <>
      <div className="v3-wrap">
        <Crumbs items={cards.length > 1 ? [{ name: 'Compare', path: ROUTES.compare }, { name: cards.map(p => p.name).join(' vs ') }] : [{ name: 'Compare' }]} />
        <header className="v3-head">
          <h1 className="v3-h1 cv-h1">{cards.length > 1 ? cards.map(p => p.display_name).join(' vs ') : 'Compare phones'}</h1>
          {cards.length < 2 && <p className="v3-lead">Add up to {MAX_COMPARE} phones. We tell you which one to get, and why.</p>}
        </header>
        <CompareSlots phones={cards} onChange={show} />
        {failed && <p className="cv-note" role="status">These phones could not load. <button type="button" onClick={() => void show(cards)}>Try again</button></p>}
        {cards.length === 1 && !failed && <p className="cv-note">Add one more phone to see which one wins.</p>}
        {cards.length > 1 && !ready && !failed && <p className="cv-note" role="status">Loading the comparison</p>}
      </div>

      {ready && (
        <>
          <section className="cv-verdict">
            <div className="v3-wrap">
              <div className="cv-main">
                {winner ? (
                  <>
                    <h2>{close ? `It is close, but get the ${winner.phone.name}` : `Get the ${winner.phone.display_name}`}</h2>
                    {text ? <p className="v3-lead">{text}</p> : why.length > 0 ? <ul className="v3-points">{why.map(w => <li key={w}><Check size={22} strokeWidth={2.4} aria-hidden="true" /><span>{w}</span></li>)}</ul> : <p className="v3-lead">It has the highest score overall, {winner.phone.overall_score?.toFixed(1)} out of 10.</p>}
                    <BuyButton phone={winner.phone} offers={winner.phone.offers?.offers} location="compare_winner" />
                  </>
                ) : (
                  <><h2>No clear winner yet</h2><p className="v3-lead">One of these phones has no score because we do not know enough about it. The facts below are still worth a look.</p></>
                )}
              </div>
              <ul className="cv-ifs">
                {others.map(o => (
                  <li key={o.phone.phone.id} style={{ background: tintOf(o.phone).pale }}>
                    {o.want ? <><b>Get the {o.phone.phone.name} if you want {o.want}.</b> {o.facts.join(' ')}</> : <><b>{o.phone.phone.name}:</b> it does not clearly beat the others in anything we compare.</>}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="v3-sec">
            <div className="v3-wrap">
              <div className="cv-tools">
                <h2 className="v3-h2">Where each phone wins</h2>
                <button type="button" className="cv-switch" aria-pressed={onlyDifferent} onClick={() => setOnlyDifferent(v => !v)}>Only show differences<i aria-hidden="true" /></button>
              </div>
              <table className="cv-table" style={{ '--n': phones.length } as CSSProperties}>
                <thead>
                  <tr>
                    <td />
                    {phones.map((p, i) => <th key={p.phone.id} scope="col"><span style={{ background: tints[i].tile }}><PhotoTile phone={p.phone} color="transparent" /><Link href={p.phone.path}>{p.phone.name}</Link></span></th>)}
                  </tr>
                </thead>
                {groups.map(g => (
                  <tbody key={g.title}>
                    <tr className="cv-group"><th colSpan={phones.length + 1} scope="colgroup">{g.title}</th></tr>
                    {g.rows.map(({ row, cells, best }) => (
                      <tr key={row.label}>
                        <th scope="row">{row.label}</th>
                        {cells.map((cell, i) => (
                          <td key={phones[i].phone.id} className={row.big ? 'is-big' : undefined}>
                            <span style={best.includes(i) ? { background: tints[i].tile } : undefined} className={best.includes(i) ? 'is-best' : undefined}>
                              {cell ?? 'Not known'}{best.includes(i) && <Check size={20} strokeWidth={2.6} aria-label="Best" />}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
              <p className="v3-small cv-foot">A colored cell with a check mark is the best in its row. Rows without one are a tie, or a number that does not tell you which phone is better. Prices are a guide. The store shows the real one.</p>
              <div className="cv-buy">
                {phones.map((p, i) => (
                  <div key={p.phone.id} style={{ background: tints[i].pale }}>
                    <h3 className="v3-h3"><Link href={p.phone.path}>{p.phone.display_name}</Link></h3>
                    <BuyButton phone={p.phone} offers={p.phone.offers?.offers} location="compare_stores" />
                    <Link href={p.phone.path} className="v3-quiet">Full specs</Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <QuestionList title="Questions about these phones" items={questions} />
        </>
      )}
    </>
  )
}
