'use client'

import type { CSSProperties, KeyboardEvent } from 'react'
import { DIAL_MAX, dialRatioFromValue, dialValueFromRatio, stepDial } from '@/lib/priceTiers'

const FINE = 1000
export const budgetText = (v: number) => (v >= DIAL_MAX ? `$${DIAL_MAX.toLocaleString('en-US')} or more` : `$${v.toLocaleString('en-US')}`)

/** The scale is not even: there is more room for the prices most people pay. */
export default function BudgetSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ratio = dialRatioFromValue(value)
  const onKeyDown = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : null
    if (!dir) return
    e.preventDefault()
    onChange(stepDial(value, dir, e.shiftKey ? 10 : 1))
  }
  return (
    <div className="bs">
      <input
        type="range"
        min={0}
        max={FINE}
        value={Math.round(ratio * FINE)}
        aria-label="Your budget"
        aria-valuetext={budgetText(value)}
        style={{ '--at': `${ratio * 100}%` } as CSSProperties}
        onChange={e => onChange(dialValueFromRatio(Number(e.target.value) / FINE))}
        onKeyDown={onKeyDown}
      />
      <p className="bs-ends" aria-hidden="true"><span>$100</span><span>$2,000+</span></p>
    </div>
  )
}
