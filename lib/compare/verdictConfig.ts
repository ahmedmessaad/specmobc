// lib/compare/verdictConfig.ts
// Pure "which phone wins this category" logic. No JSX.

import type { PhoneDetail as Phone } from '@/lib/types'

export interface VerdictItem {
  iconKey: 'camera' | 'battery' | 'charging' | 'performance' | 'display' | 'weight' | 'value'
  label: string
  unit: string
  getter: (p: Phone) => number | null
  desc: string
  lower?: boolean
  /** Smallest lead that counts as a win. Anything closer is a tie. */
  margin?: number
}

const all = (phones: Phone[], getter: (p: Phone) => number | null | undefined) => phones.every(p => getter(p) != null)

/**
 * What decides each category. Megapixels, mAh and screen size do not: they say little about
 * photos, battery life or how good a screen is. The API applies the same rules (Catalog.compare).
 */
export function verdictItems(phones: Phone[]): VerdictItem[] {
  const euHours = all(phones, p => p.eu_battery_hours)
  const antutu = phones.filter(p => p.antutu_score != null).map(p => p.antutu_score as number)

  return [
    { iconKey: 'camera', label: 'Camera', unit: '/10', getter: p => p.compare_axes?.camera ?? null, desc: 'Camera hardware score', margin: 0.3 },
    euHours
      ? { iconKey: 'battery', label: 'Battery', unit: ' h', getter: p => p.eu_battery_hours ?? null, desc: 'EU energy label battery life', margin: 1 }
      : { iconKey: 'battery', label: 'Battery', unit: '/10', getter: p => p.battery_score, desc: 'Battery score', margin: 0.3 },
    { iconKey: 'charging', label: 'Charging', unit: 'W', getter: p => p.fast_charging_w, desc: 'Wired charging speed' },
    antutu.length === phones.length
      ? { iconKey: 'performance', label: 'Performance', unit: ' pts', getter: p => p.antutu_score, desc: 'AnTuTu benchmark', margin: Math.max(...antutu, 0) * 0.03 }
      : { iconKey: 'performance', label: 'Performance', unit: '/10', getter: p => p.compare_axes?.performance ?? null, desc: 'Performance score', margin: 0.3 },
    { iconKey: 'display', label: 'Display', unit: '/10', getter: p => p.compare_axes?.display ?? null, desc: 'Screen quality score', margin: 0.3 },
    { iconKey: 'weight', label: 'Weight', unit: 'g', getter: p => p.weight_g, desc: 'Total weight', lower: true },
    { iconKey: 'value', label: 'Value', unit: '/10', getter: p => p.value_score ?? null, desc: 'Specs for the price', margin: 0.3 },
  ]
}

const isScored = (p: Phone) => (p.compare_score ?? p.overall_score) != null

/** The score used to rank compared phones. */
export function compareScoreOf(p: Phone): number {
  return p.compare_score ?? p.overall_score ?? 0
}

/**
 * Index of the phone that clearly leads, or -1 for a tie or when any phone has no value:
 * missing data must not hand another phone the win.
 */
export function getBestIdx(phones: Phone[], item: Pick<VerdictItem, 'getter' | 'lower' | 'margin'>): number {
  const values = phones.map(item.getter)
  if (values.length < 2 || values.some(v => v == null)) return -1
  const sorted = (values as number[]).slice().sort((a, b) => (item.lower ? a - b : b - a))
  const lead = Math.round(Math.abs(sorted[0] - sorted[1]) * 1e4) / 1e4
  if (lead === 0 || lead < (item.margin ?? 0)) return -1
  return values.indexOf(sorted[0])
}
export type RowRank = 'best' | 'low' | null

/**
 * Per-row marks for the spec table. Exactly one of two cases applies per row:
 *  - Clear winner (one phone has the top value, like 200 MP vs 50 vs 48): only that phone gets
 *    "best". Nobody gets "low"; the gap is already obvious.
 *  - No clear winner (the top value is shared, like RAM 16 / 16 / 12 or zoom 5x / 5x / 4x): nobody
 *    gets "best", because nobody won. Every phone below the shared top gets "low", so the user can
 *    see that it is behind the other two.
 *  - Nothing is marked when all values are equal or fewer than two phones have a value.
 */
export function getRowRanks(phones: Phone[], getter: (p: Phone) => number | null, lower = false): RowRank[] {
  const values = phones.map(getter)
  const valid = values.filter((v): v is number => v != null)
  const ranks: RowRank[] = values.map(() => null)
  if (valid.length < 2 || new Set(valid).size < 2) return ranks

  const best = lower ? Math.min(...valid) : Math.max(...valid)
  const hasClearWinner = valid.filter(v => v === best).length === 1

  values.forEach((v, i) => {
    if (v == null) return
    if (hasClearWinner) {
      if (v === best) ranks[i] = 'best'
    } else if (v !== best) {
      ranks[i] = 'low'
    }
  })
  return ranks
}

/**
 * Optional: require a minimum score gap before crowning a winner in the
 * hero verdict, so a 0.1-point score gap doesn't read as
 * definitive when the loser objectively won more raw-spec categories.
 * Wire this into VerdictHero if you want "too close to call" framing —
 * see the isClose check that already exists there.
 */
export function isCloseCall(topScore: number, secondScore: number, threshold = 0.3): boolean {
  return topScore - secondScore < threshold
}

/**
 * The single winner rule. Highest score wins; a tie goes to the newer model, then the
 * lower price, then the lower id. It depends only on the set of phones, never on the
 * order they were added in. No winner while any phone has no score. The API applies the same rule.
 */
export function pickWinnerId(phones: Phone[], scoreOf: (p: Phone) => number): number | null {
  if (phones.length < 2 || !phones.every(isScored)) return null
  const older = (p: Phone) => Number(phones.some(o => p.newer_ids?.includes(o.id)))
  let best: Phone | null = null
  for (const p of phones) {
    if (!best) { best = p; continue }
    const diff = scoreOf(p) - scoreOf(best)
    if (diff > 0) { best = p; continue }
    if (diff < 0) continue
    if (older(p) !== older(best)) { if (older(p) < older(best)) best = p; continue }
    const price = p.price_usd ? p.price_usd : Infinity
    const bestPrice = best.price_usd ? best.price_usd : Infinity
    if (price < bestPrice || (price === bestPrice && p.id < best.id)) best = p
  }
  return best ? best.id : null
}
