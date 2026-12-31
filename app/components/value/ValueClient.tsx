'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import PhotoTile from '@/app/components/shared/PhotoTile'
import SearchBox from '@/app/components/shared/SearchBox'
import { loadCatalog, loadPhone } from '@/lib/catalog'
import type { CatalogPhone } from '@/lib/catalogRow'
import { API_BASE } from '@/lib/config'
import { variantLabel } from '@/lib/phone'
import { formatUsd } from '@/lib/price'
import { tintsFor } from '@/lib/tints'
import type { PhoneVariant } from '@/lib/types'

const SCREEN = [['perfect', 'No marks'], ['minor_scratches', 'Light scratches'], ['deep_scratches', 'Deep scratches'], ['cracked_touch_ok', 'Cracked, touch works'], ['cracked_unresponsive', 'Cracked, touch fails']] as const
const BODY = [['flawless', 'Like new'], ['light_wear', 'Light wear'], ['moderate_wear', 'Clear wear'], ['heavy_wear', 'Heavy wear'], ['cracked_back', 'Cracked back']] as const
const BATTERY = [['10', '90% or more'], ['8', '80 to 89%'], ['6', '70 to 79%'], ['3', 'Under 70%']] as const
const BROKEN = [['camera', 'Camera'], ['biometric', 'Face or finger unlock'], ['audio', 'Speaker or microphone'], ['charging_port', 'Charging port'], ['buttons', 'Buttons']] as const

interface Result { estimated_range: { low: number; high: number }; baseline_price: number; price_basis: string | null }

function Choice({ legend, options, value, onChange }: { legend: string; options: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="pv-set">
      <legend>{legend}</legend>
      <div>{options.map(([id, label]) => <button key={id} type="button" className="v3-chip" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>)}</div>
    </fieldset>
  )
}

export default function ValueClient() {
  const [phone, setPhone] = useState<CatalogPhone | null>(null)
  const [variants, setVariants] = useState<PhoneVariant[]>([])
  const [variant, setVariant] = useState('')
  const [screen, setScreen] = useState('')
  const [body, setBody] = useState('')
  const [battery, setBattery] = useState('')
  const [broken, setBroken] = useState<string[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  // A link from a phone page names the phone.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('phone')
    if (slug) loadCatalog().then(all => setPhone(all.find(p => p.full_slug === slug) ?? null)).catch(() => {})
  }, [])

  useEffect(() => {
    setVariants([])
    setVariant('')
    setResult(null)
    setMessage('')
    if (!phone) return
    let stale = false
    loadPhone(phone.full_slug).then(d => { if (!stale) setVariants(d.phone.variants) }).catch(() => {})
    return () => { stale = true }
  }, [phone])

  useEffect(() => { setResult(null); setMessage('') }, [variant, screen, body, battery, broken])

  const ready = !!(phone && screen && body && battery)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch(`${API_BASE}/tradein/estimate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_id: phone.id, variant_id: variant ? Number(variant) : undefined, screen_condition: screen, body_condition: body,
          battery_health: Number(battery), battery_non_original: false, screen_non_original: false, broken_components: broken,
        }),
      })
      if (res.status === 422) setMessage('We have no price for this phone, so we cannot estimate its value.')
      else if (!res.ok) throw new Error(`HTTP ${res.status}`)
      else setResult(await res.json() as Result)
    } catch {
      setMessage('The estimate could not load. Wait a minute and try again.')
    } finally {
      setBusy(false)
    }
  }

  const tint = phone ? tintsFor([phone.id])[0] : null

  return (
    <form className="pv" onSubmit={submit}>
      <div className="pv-pick">
        {phone && tint && (
          <div className="pv-phone" style={{ background: tint.pale }}>
            <PhotoTile phone={phone} color={tint.tile} />
            <b><Link href={phone.path} prefetch={false}>{phone.display_name}</Link></b>
          </div>
        )}
        <SearchBox big placeholder={phone ? 'Choose a different phone' : 'Which phone do you have?'} onPick={setPhone} />
      </div>
      {variants.length > 1 && <Choice legend="Storage" options={variants.map(v => [String(v.id), variantLabel(v)] as const)} value={variant} onChange={setVariant} />}
      <Choice legend="Screen" options={SCREEN} value={screen} onChange={setScreen} />
      <Choice legend="Back and sides" options={BODY} value={body} onChange={setBody} />
      <Choice legend="Battery health" options={BATTERY} value={battery} onChange={setBattery} />
      <fieldset className="pv-set">
        <legend>Anything not working? Leave empty if all works.</legend>
        <div>{BROKEN.map(([id, label]) => <button key={id} type="button" className="v3-chip" aria-pressed={broken.includes(id)} onClick={() => setBroken(b => (b.includes(id) ? b.filter(x => x !== id) : [...b, id]))}>{label}</button>)}</div>
      </fieldset>
      <button type="submit" className="v3-btn pv-go" disabled={!ready || busy}>{busy ? 'Working it out' : 'See the value'}</button>
      {!ready && <p className="v3-small">Choose your phone, screen, body and battery first.</p>}
      <div role="status">
        {message && <p className="pv-out">{message}</p>}
        {result && (
          <div className="pv-out">
            <p>Roughly worth</p>
            <b>{formatUsd(result.estimated_range.low)} to {formatUsd(result.estimated_range.high)}</b>
            <p className="v3-small">Worked out from a {result.price_basis === 'checked' ? 'checked' : 'reference'} price of {formatUsd(result.baseline_price)} new, in US dollars. It is a guide, not an offer.</p>
          </div>
        )}
      </div>
    </form>
  )
}
