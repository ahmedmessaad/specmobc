import { unpackCatalog, type CatalogFile, type CatalogPhone } from './catalogRow'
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

/** Phones that contain every word of the query, best match first. */
export function searchCatalog(all: CatalogPhone[], query: string, limit = 6): CatalogPhone[] {
  const q = query.trim().toLowerCase()
  const words = q.split(/[^a-z0-9+]+/).filter(Boolean)
  if (!words.length) return []
  const hits = all.flatMap((p, i) => {
    const name = p.display_name.toLowerCase()
    const hay = `${p.brand.toLowerCase()} ${name}`
    if (!words.every(w => hay.includes(w))) return []
    const short = p.name.toLowerCase()
    return [{ p, i, rank: name === q || short === q ? 3 : name.startsWith(q) || short.startsWith(q) ? 2 : 1 }]
  })
  hits.sort((a, b) => b.rank - a.rank || a.i - b.i)
  return hits.slice(0, limit).map(h => h.p)
}
