import { cache } from 'react'
import { api, optional } from './api'
import type { CatalogPhone } from './catalogRow'
import type { Phone } from './types'

function toCatalog(p: Phone, buyable: boolean): CatalogPhone {
  return {
    id: p.id, brand: p.brand, name: p.name, display_name: p.display_name, full_slug: p.full_slug, path: p.path,
    price_usd: p.price_usd, main_image_url: p.main_image_url, overall_score: p.overall_score,
    camera: p.camera_score, speed: p.performance_score, battery: p.battery_score, screen: p.display_score, build: p.build_score ?? null,
    inches: p.screen_size, grams: p.weight_g, watts: p.fast_charging_w, foldable: !!p.is_foldable, released: p.release_ts ?? 0, buyable, newer: p.newer_ids ?? [],
  }
}

const ANSWER_LIMIT = 20
const PER_BRAND = 2

/**
 * Ids of every phone the API would recommend. It returns at most 20 phones and 2 per brand, so a price range
 * that hits either limit is split in two until the answer is complete.
 */
async function buyableIds(phones: Phone[]): Promise<Set<number>> {
  const prices = [...new Set(phones.flatMap(p => (p.price_usd != null ? [p.price_usd] : [])))].sort((a, b) => a - b)
  const ids = new Set<number>()
  const read = async (from: number, to: number): Promise<void> => {
    if (from >= to) return
    const res = await optional(api.phones.recommend({ min_price: prices[from], max_price: prices[to - 1], limit: ANSWER_LIMIT }))
    const found = res?.phones ?? []
    found.forEach(p => ids.add(p.id))
    const perBrand = new Map<string, number>()
    found.forEach(p => perBrand.set(p.brand, (perBrand.get(p.brand) ?? 0) + 1))
    if (found.length < ANSWER_LIMIT && ![...perBrand.values()].some(n => n >= PER_BRAND)) return
    if (to - from === 1) {
      // Same brand, same price: other priorities bring up the phones the limit left out.
      for (const priorities of ['camera', 'battery', 'compact']) {
        const more = await optional(api.phones.recommend({ priorities, min_price: prices[from], max_price: prices[from], limit: ANSWER_LIMIT }))
        more?.phones.forEach(p => ids.add(p.id))
      }
      return
    }
    const middle = (from + to) >> 1
    await read(from, middle)
    await read(middle, to)
  }
  await read(0, prices.length)
  return ids
}

/** Every phone on the site, newest first. Read once per build. */
export const getCatalog = cache(async (): Promise<CatalogPhone[]> => {
  const phones: Phone[] = []
  for (let page = 1; ; page++) {
    const res = await api.phones.search({ page, page_size: 100 })
    phones.push(...res.results)
    if (page >= res.total_pages || !res.results.length) break
  }
  const buyable = await buyableIds(phones)
  return phones.map(p => toCatalog(p, buyable.has(p.id)))
})
