import type { CatalogPhone } from './catalogRow'
import { BUDGET_CEILING_RATIO, BUDGET_FLOOR_RATIO, BUDGET_WIDEN_FLOOR_RATIO, DIAL_MAX } from './priceTiers'

export const PRIORITIES = [
  { id: 'camera', label: 'Camera' },
  { id: 'battery', label: 'Battery life' },
  { id: 'performance', label: 'Speed and games' },
  { id: 'display', label: 'Screen' },
  { id: 'compact', label: 'Small size' },
  { id: 'lightweight', label: 'Light weight' },
  { id: 'charging', label: 'Fast charging' },
  { id: 'foldable', label: 'Folding' },
] as const

export type PriorityId = (typeof PRIORITIES)[number]['id']
export const MAX_PRIORITIES = 3

/** Names used by older links and by the search box. */
const SAME: Record<string, PriorityId> = { gaming: 'performance', fast_charging: 'charging', smooth_display: 'display' }

export function priorityOf(value: string): PriorityId | null {
  const id = SAME[value] ?? value
  return PRIORITIES.some(p => p.id === id) ? (id as PriorityId) : null
}

const FIT: Record<Exclude<PriorityId, 'foldable'>, (p: CatalogPhone) => number | null> = {
  camera: p => p.camera,
  battery: p => p.battery,
  performance: p => p.speed,
  display: p => p.screen,
  compact: p => (p.inches ? Math.max(0, 10 - (p.inches - 5.5) * 4) : null),
  lightweight: p => (p.grams ? Math.max(0, 10 - (p.grams - 140) / 8) : null),
  charging: p => (p.watts ? Math.min(10, p.watts / 10) : null),
}

export interface FinderResult { phones: CatalogPhone[]; widened: boolean }

/** Scores this near each other count as the same. */
const CLOSE = 0.1

/** Best first; between close scores the newer phone leads. Mirrors the API (ranking.order). */
function order(found: { p: CatalogPhone; fit: number }[]): CatalogPhone[] {
  const pool = [...found].sort((a, b) => b.fit - a.fit || b.p.released - a.p.released || a.p.id - b.p.id)
  const ranked: CatalogPhone[] = []
  while (pool.length) {
    let pick = 0
    for (let i = 1; i < pool.length && pool[0].fit - pool[i].fit <= CLOSE + 1e-9; i++) if (pool[i].p.released > pool[pick].p.released) pick = i
    ranked.push(pool.splice(pick, 1)[0].p)
  }
  return newerFirst(ranked)
}

/** Holds a phone back until every newer model of it in the same list has been placed. */
export function newerFirst(phones: CatalogPhone[]): CatalogPhone[] {
  const present = new Set(phones.map(p => p.id))
  const placed = new Set<number>()
  const held: CatalogPhone[] = []
  const out: CatalogPhone[] = []
  for (const phone of phones) {
    held.push(phone)
    for (let i = 0; i < held.length;) {
      const q = held[i]
      if (q.newer.every(n => placed.has(n) || !present.has(n))) {
        out.push(q)
        placed.add(q.id)
        held.splice(i, 1)
        i = 0
      } else i++
    }
  }
  return [...out, ...held]
}

/** The API ranks /phones/recommend the same way. Working it out here means the slider never waits. */
export function findPhones(all: CatalogPhone[], budget: number, wanted: PriorityId[] = [], limit = 5): FinderResult {
  const max = budget >= DIAL_MAX ? Infinity : Math.round(budget * BUDGET_CEILING_RATIO)
  const soft = wanted.filter((id): id is Exclude<PriorityId, 'foldable'> => id !== 'foldable')

  const run = (min: number) => {
    const found = all.flatMap(p => {
      const price = p.price_usd
      if (!p.buyable || p.overall_score == null || price == null || price < min || price > max) return []
      if (wanted.includes('foldable') && !p.foldable) return []
      const fits = soft.map(id => FIT[id](p))
      if (fits.some(v => v == null)) return []
      return [{ p, fit: fits.length ? (fits as number[]).reduce((a, b) => a + b, 0) / fits.length : p.overall_score }]
    })
    const perBrand = new Map<string, number>()
    return order(found).flatMap(p => {
      const n = (perBrand.get(p.brand) ?? 0) + 1
      perBrand.set(p.brand, n)
      return n <= 2 ? [p] : []
    }).slice(0, limit)
  }

  const phones = run(Math.round(budget * BUDGET_FLOOR_RATIO))
  if (phones.length) return { phones, widened: false }
  const wider = run(Math.round(budget * BUDGET_WIDEN_FLOOR_RATIO))
  return { phones: wider, widened: wider.length > 0 }
}

type Area = 'camera' | 'speed' | 'battery' | 'screen' | 'build'
const AREAS: { key: Area; good: string; bad: string }[] = [
  { key: 'camera', good: 'camera', bad: 'camera' },
  { key: 'speed', good: 'speed', bad: 'speed' },
  { key: 'battery', good: 'battery', bad: 'battery' },
  { key: 'screen', good: 'screen', bad: 'screen' },
  { key: 'build', good: 'build', bad: 'build' },
]

/** The strongest and weakest area of a phone, in plain words. */
export function strongAndWeak(p: Record<Area, number | null>): { good: string | null; bad: string | null } {
  const known = AREAS.flatMap(a => (p[a.key] != null ? [{ ...a, v: p[a.key] as number }] : [])).sort((a, b) => b.v - a.v)
  if (known.length < 2) return { good: null, bad: null }
  const [top] = known
  const low = known[known.length - 1]
  return {
    good: `Its ${top.good} is its best part, at ${top.v.toFixed(1)} out of 10.`,
    // A score of 7 or more is not a weakness.
    bad: low.v < 7 ? `Its ${low.bad} is its weakest part, at ${low.v.toFixed(1)} out of 10.` : null,
  }
}

/** One short reason for a result, from the visitor's first choice when there is one. */
export function reasonFor(p: CatalogPhone, wanted: PriorityId[]): string | null {
  const first = wanted[0]
  if (first === 'compact' && p.inches) return `${p.inches} inch screen`
  if (first === 'lightweight' && p.grams) return `Weighs ${p.grams} g`
  if (first === 'charging' && p.watts) return `${p.watts} W wired charging`
  const areas: [PriorityId, string, number | null][] = [['camera', 'Camera', p.camera], ['battery', 'Battery', p.battery], ['performance', 'Speed', p.speed], ['display', 'Screen', p.screen]]
  const chosen = areas.find(a => a[0] === first) ?? [...areas].sort((a, b) => (b[2] ?? 0) - (a[2] ?? 0))[0]
  return chosen[2] != null ? `${chosen[1]} ${chosen[2].toFixed(1)} out of 10` : null
}

const TARGET = ['Apple', 'Samsung', 'Google'] as const

const RECENT_SECONDS = 540 * 86_400

const isRecent = (p: CatalogPhone) => Date.now() / 1000 - p.released < RECENT_SECONDS

/** The brand's best recent phone in a price range. Phones with a store link come first. */
function mainModel(all: CatalogPhone[], brand: string, min: number, max: number): CatalogPhone | undefined {
  const now = Date.now() / 1000
  return all
    .filter(p => p.brand === brand && !p.foldable && p.main_image_url && p.overall_score != null && p.price_usd != null && p.price_usd >= min && p.price_usd <= max && p.released <= now)
    .sort((a, b) => Number(b.buyable) - Number(a.buyable) || a.newer.length - b.newer.length || Number(isRecent(b)) - Number(isRecent(a)) || (b.overall_score as number) - (a.overall_score as number) || b.released - a.released)[0]
}

/** One well-known phone each from Apple, Samsung and Google, to start the first comparison. */
export const starterPhones = (all: CatalogPhone[]): CatalogPhone[] => TARGET.flatMap(b => mainModel(all, b, 700, 1099) ?? mainModel(all, b, 0, 5000) ?? [])

/** The comparisons people look for most: the main models of the big brands against each other. */
export function popularPairs(all: CatalogPhone[]): [CatalogPhone, CatalogPhone][] {
  const pairs: [CatalogPhone, CatalogPhone][] = []
  const seen = new Set<string>()
  for (const [min, max] of [[700, 1099], [1100, 1600], [250, 699]] as const) {
    const [a, s, g] = TARGET.map(b => mainModel(all, b, min, max))
    for (const [x, y] of [[a, s], [g, s], [a, g]]) {
      if (!x || !y || !isRecent(x) || !isRecent(y)) continue
      const key = [x.id, y.id].sort().join()
      if (!seen.has(key)) { seen.add(key); pairs.push([x, y]) }
    }
  }
  return pairs
}
