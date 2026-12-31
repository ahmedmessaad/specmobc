import { unpackCatalog, type CatalogFile, type CatalogPhone } from './catalogRow'
import { nearest } from './fuzzy'
import type { FullSpecificationsResponse, PhoneDetail } from './types'

export interface ComparedPhone {
  phone: PhoneDetail
  specs: FullSpecificationsResponse['full_specifications']
}

async function read<T>(path: string): Promise<T> {
  const res = await fetch(path)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}

let pending: Promise<CatalogPhone[]> | null = null

/** All phones, from a file saved with the site. It works even while the API is asleep. */
export function loadCatalog(): Promise<CatalogPhone[]> {
  pending ??= read<CatalogFile>('/data/phones.json').then(unpackCatalog).catch(err => {
    pending = null
    throw err
  })
  return pending
}

export const loadPhone = (slug: string) => read<ComparedPhone>(`/data/phones/${encodeURIComponent(slug)}.json`)

/** Turns the short ways people type a model into its name: "s26u", "17pm", "ip16", "pixel10". */
export function expandQuery(query: string): string {
  return query.toLowerCase()
    .replace(/\bip\s*(?=\d)/g, 'iphone ')
    .replace(/\b(galaxy|iphone|pixel|redmi|note|poco|oneplus|xiaomi|samsung|moto|nothing|honor|oppo|vivo|realme)(?=[a-z]?\d)/g, '$1 ')
    .replace(/(\d)\s*(?:u|ultra)\b/g, '$1 ultra')
    .replace(/(\d)\s*(?:pm|promax)\b/g, '$1 pro max')
    .replace(/(\d)\s*(?:pxl|proxl)\b/g, '$1 pro xl')
    .replace(/(\d)\s*pro\b/g, '$1 pro')
    .replace(/\bpromax\b/g, 'pro max')
    .trim()
}

const wordsOf = (text: string) => text.split(/[^a-z0-9+]+/).filter(Boolean)

function match(all: CatalogPhone[], words: string[]): CatalogPhone[] {
  if (!words.length) return []
  const q = words.join(' ')
  const squashed = words.join('')
  const hits = all.flatMap((p, i) => {
    const name = p.display_name.toLowerCase()
    const hay = `${p.brand.toLowerCase()} ${name}`
    if (!words.every(w => hay.includes(w)) && !name.replace(/\s+/g, '').includes(squashed)) return []
    const short = p.name.toLowerCase()
    const rank = name === q || short === q ? 3 : name.startsWith(q) || short.startsWith(q) || name.endsWith(` ${q}`) ? 2 : 1
    return [{ p, i, rank }]
  })
  hits.sort((a, b) => b.rank - a.rank || a.i - b.i)
  return hits.map(h => h.p)
}

/** Phones that match the query, best first. Spelling slips are corrected only when nothing matches as typed. */
export function searchCatalog(all: CatalogPhone[], query: string, limit = 6): CatalogPhone[] {
  const words = wordsOf(expandQuery(query))
  let hits = match(all, words)
  if (!hits.length && words.length) {
    const known = new Set(all.flatMap(p => wordsOf(`${p.brand} ${p.display_name}`.toLowerCase())))
    const fixed = words.map(w => (w.length >= 3 && !/\d/.test(w) ? nearest(w, known) ?? w : w))
    hits = match(all, fixed)
  }
  return hits.slice(0, limit)
}
