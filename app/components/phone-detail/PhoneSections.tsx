import type { ReactNode } from 'react'
import Link from 'next/link'
import { Check, ChevronDown, X } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import { trackNextStep } from '@/lib/events'
import { formatUsd } from '@/lib/price'
import { promisedUpdates, sheetValue, type FitPoint } from '@/lib/phoneFit'
import { releaseLabel } from '@/lib/phoneCopy'
import { tintsFor, type Tint } from '@/lib/tints'
import type { ComparePair, Phone, PhoneDetail } from '@/lib/types'
import type { FullSpecs } from './PhoneSpecs'

export function PhotoTile({ phone, color, first }: { phone: Pick<Phone, 'main_image_url'>; color: string; first?: boolean }) {
  return (
    <span className="v3-tile" style={{ background: color }}>
      {phone.main_image_url && <img src={phone.main_image_url} alt="" width={120} height={150} loading={first ? 'eager' : 'lazy'} decoding="async" />}
    </span>
  )
}

function Points({ items, good }: { items: FitPoint[]; good: boolean }) {
  const Icon = good ? Check : X
  return (
    <ul className="v3-points">
      {items.map(p => (
        <li key={p.lead + p.text}>
          <Icon size={22} strokeWidth={2.4} aria-hidden="true" />
          <span>{p.lead && <><b>{p.lead}</b> </>}{p.text}</span>
        </li>
      ))}
    </ul>
  )
}

export function ShouldYouBuy({ name, yes, no, pale }: { name: string; yes: FitPoint[]; no: FitPoint[]; pale: string }) {
  if (!yes.length && !no.length) return null
  return (
    <section className="v3-sec pg-first" id="why">
      <div className="v3-wrap">
        <h2 className="v3-h2">Should you buy the {name}?</h2>
        <div className="pg-yn">
          {yes.length > 0 && <div style={{ background: pale }}><h3>Yes, if you</h3><Points items={yes} good /></div>}
          {no.length > 0 && <div><h3>No, if you</h3><Points items={no} good={false} /></div>}
        </div>
      </div>
    </section>
  )
}

const MARKS = [
  ['display_score', 'Screen'], ['camera_score', 'Camera'], ['performance_score', 'Speed'], ['battery_score', 'Battery'], ['build_score', 'Build'],
] as const

export function GoodAt({ phone, specs, tint }: { phone: PhoneDetail; specs: FullSpecs; tint: Tint }) {
  const marks = MARKS.flatMap(([key, label]) => (phone[key] != null ? [{ label, score: phone[key] as number }] : []))
    .sort((a, b) => b.score - a.score)
  const updates = promisedUpdates(specs)
  const released = releaseLabel(phone)
  const life = sheetValue(specs, 'EU energy label', 'Battery life')
  const capacity = sheetValue(specs, 'Battery', 'Capacity')
  const cameras = [phone.ultrawide_mp && `${phone.ultrawide_mp} MP ultrawide`, phone.optical_zoom_x && `${phone.optical_zoom_x}x zoom`, phone.selfie_mp && `${phone.selfie_mp} MP selfie`].filter(Boolean)

  const facts = [
    phone.screen_size && ['Screen', `${phone.screen_size} in${phone.refresh_rate_hz ? `, ${phone.refresh_rate_hz} Hz` : ''}`, phone.weight_g ? `The phone weighs ${phone.weight_g} g` : ''],
    life ? ['Battery', life, `Per charge, on the EU label${capacity ? `. ${capacity}` : ''}`] : capacity && ['Battery', capacity, ''],
    phone.main_camera_mp && ['Cameras', `${phone.main_camera_mp} MP main`, cameras.join(', ')],
    phone.fast_charging_w && ['Charging', `${phone.fast_charging_w} W wired`, phone.wireless_charging_w ? `${phone.wireless_charging_w} W wireless` : ''],
    phone.water_resistance && ['Water and dust', phone.water_resistance, ''],
    updates != null ? ['Updates', `${updates} promised`, released ? `Released in ${released}` : ''] : released && ['Released', released, ''],
  ].filter(Boolean) as [string, string, string][]

  if (!marks.length && !facts.length) return null
  return (
    <section className="v3-sec">
      <div className="v3-wrap">
        <h2 className="v3-h2">What is it good at?</h2>
        {marks.length > 0 && (
          <ul className="pg-marks" style={{ gridTemplateColumns: `repeat(${marks.length}, minmax(0, 1fr))` }}>
            {marks.map(m => (
              <li key={m.label} style={{ background: tint.pale, height: `calc(${m.score} * var(--unit))` }}><b>{m.score.toFixed(1)}</b><span>{m.label}</span></li>
            ))}
          </ul>
        )}
        <dl className="pg-facts">
          {facts.map(([label, value, note]) => <div key={label}><dt>{label}</dt><dd>{value}</dd>{note && <dd>{note}</dd>}</div>)}
        </dl>
      </div>
    </section>
  )
}

interface Row { label: string; get: (p: Phone) => number | null; show: (n: number) => string; best?: 'high' | 'low' }

const one = (n: number) => n.toFixed(1)
const ROWS: Row[] = [
  { label: 'Score', get: p => p.overall_score, show: one, best: 'high' },
  { label: 'Price', get: p => p.price_usd, show: formatUsd, best: 'low' },
  { label: 'Camera', get: p => p.camera_score, show: one, best: 'high' },
  { label: 'Speed', get: p => p.performance_score, show: one, best: 'high' },
  { label: 'Battery', get: p => p.battery_score, show: one, best: 'high' },
  { label: 'Screen size', get: p => p.screen_size, show: n => `${n} in` },
  { label: 'Weight', get: p => p.weight_g, show: n => `${n} g`, best: 'low' },
]

/** The phone next to its two closest rivals. A cell is marked best only when every phone has a value. */
export function Rivals({ phone, rivals, pairs }: { phone: PhoneDetail; rivals: Phone[]; pairs: ComparePair[] }) {
  if (!rivals.length) return null
  const all: Phone[] = [phone, ...rivals]
  const tints = tintsFor(all.map(p => p.id))
  return (
    <section className="v3-sec" id="versus">
      <div className="v3-wrap">
        <h2 className="v3-h2">{phone.name} vs its closest rivals</h2>
        <div className="pg-vs-wrap">
          <table className="pg-vs">
            <thead>
              <tr>
                <td className="v3-only-d" />
                {all.map((p, i) => (
                  <th key={p.id} scope="col" style={{ background: tints[i].tile }}>
                    <PhotoTile phone={p} color="transparent" />
                    {i ? <Link href={p.path}>{p.display_name}</Link> : p.display_name}
                  </th>
                ))}
              </tr>
            </thead>
            {ROWS.map(row => {
              const label = row.label === 'Price' && all.some(p => p.price_basis === 'placeholder') ? 'Reference price' : row.label
              const values = all.map(row.get)
              if (values.every(v => v == null)) return null
              const known = values.filter((v): v is number => v != null)
              const top = row.best && known.length === all.length ? (row.best === 'high' ? Math.max(...known) : Math.min(...known)) : null
              const single = known.filter(v => v === top).length === 1
              return (
                <tbody key={row.label}>
                  <tr className="v3-only-m"><th colSpan={all.length} scope="colgroup">{label}</th></tr>
                  <tr>
                    <th className="v3-only-d" scope="row">{label}</th>
                    {values.map((v, i) => {
                      const wins = single && v === top
                      return <td key={all[i].id} style={wins ? { background: tints[i].tile, fontWeight: 700 } : undefined}>{v == null ? 'Not known' : row.show(v)}{wins && <span className="sr-only"> (best)</span>}</td>
                    })}
                  </tr>
                </tbody>
              )
            })}
          </table>
        </div>
        <div className="pg-links">
          {pairs.map(pair => {
            const other = pair.phones.find(p => p.id !== phone.id)
            return other && (
              <Link key={pair.path} prefetch={false} href={pair.path} className="v3-btn is-line" onClick={() => trackNextStep('phone.rival', pair.path, 'phone', phone.id)}>
                {phone.name} vs {other.name}
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Fold({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open}>
      <summary><h3 className="v3-h3">{title}</h3><ChevronDown size={22} strokeWidth={2.2} aria-hidden="true" /></summary>
      <div className="v3-fold-in">{children}</div>
    </details>
  )
}

export function SpecSheet({ name, groups }: { name: string; groups: [string, Record<string, string>][] }) {
  if (!groups.length) return null
  return (
    <section className="v3-sec" id="specs">
      <div className="v3-wrap v3-two">
        <h2 className="v3-h2">{name} full specs</h2>
        <div className="v3-fold">
          {groups.map(([title, rows], i) => (
            <Fold key={title} title={title} open={i < 3}>
              <table><tbody>{Object.entries(rows).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
            </Fold>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Questions({ name, items, updatedAt }: { name: string; items: { q: string; a: string }[]; updatedAt: string | null }) {
  if (items.length < 3) return null
  return (
    <section className="v3-sec" id="ask">
      <div className="v3-wrap v3-two">
        <h2 className="v3-h2">Questions about the {name}</h2>
        <div className="v3-fold">
          {items.map((item, i) => <Fold key={item.q} title={item.q} open={i === 0}><p>{item.a}</p></Fold>)}
          {updatedAt && <p className="v3-small" style={{ marginTop: 18 }}>Last updated on {longDate(updatedAt)}.</p>}
        </div>
      </div>
    </section>
  )
}

export function longDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/** The best cheaper phone and the best dearer one, then the lists this phone is in. */
export function WhereNext({ phone, similar }: { phone: PhoneDetail; similar: Phone[] }) {
  const price = phone.price_usd
  const scored = similar.filter(p => p.overall_score != null && p.price_usd != null)
  const top = (list: Phone[]) => [...list].sort((a, b) => (b.overall_score as number) - (a.overall_score as number)).slice(0, 2)
  const less = price ? top(scored.filter(p => (p.price_usd as number) <= price * 0.9)) : []
  const more = price ? top(scored.filter(p => (p.price_usd as number) >= price * 1.1 && (p.overall_score as number) > (phone.overall_score ?? 0))) : []
  const others = [...less, ...more]
  const tints = tintsFor(others.map(p => p.id))
  const track = (href: string) => () => trackNextStep('phone.next', href, 'phone', phone.id)
  const heading = less.length && more.length ? 'Spend less, or more' : less.length ? 'Spend less' : 'Spend more'

  return (
    <section className="v3-sec">
      <div className="v3-wrap pg-next">
        {others.length > 0 && (
          <div>
            <h2 className="v3-h2">{heading}</h2>
            <ul className="v3-rows">
              {others.map((p, i) => (
                <li key={p.id}>
                  <Link prefetch={false} href={p.path} onClick={track(p.path)}>
                    <PhotoTile phone={p} color={tints[i].tile} />
                    <span><b>{p.display_name}</b>Scores {(p.overall_score as number).toFixed(1)}, {formatUsd(p.price_usd)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2 className="v3-h2">Keep looking</h2>
          <ul className="v3-rows is-text">
            {phone.categories.filter(c => c.rank <= 10).slice(0, 3).map(c => (
              <li key={c.slug}><Link prefetch={false} href={c.path} onClick={track(c.path)}><span><b>{c.title}</b>The {phone.name} is number {c.rank}</span></Link></li>
            ))}
            <li><Link prefetch={false} href={phone.brand_path} onClick={track(phone.brand_path)}><span><b>All {phone.brand} phones</b></span></Link></li>
            <li><Link prefetch={false} href={ROUTES.pick} onClick={track(ROUTES.pick)}><span><b>Phone Finder</b>Set a budget and see the best phones</span></Link></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
