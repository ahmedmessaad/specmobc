import type { Phone } from './types'

/** The part of a phone that cards, search, the finder and the compare tray need. */
export type CardPhone = Pick<Phone, 'id' | 'brand' | 'name' | 'display_name' | 'full_slug' | 'path' | 'price_usd' | 'main_image_url' | 'overall_score'>

export interface CatalogPhone extends CardPhone {
  camera: number | null
  speed: number | null
  battery: number | null
  screen: number | null
  build: number | null
  inches: number | null
  grams: number | null
  watts: number | null
  foldable: boolean
  /** Release day as a unix timestamp. */
  released: number
  /** Has a US, UK or German store link and a price. Only these phones are recommended. */
  buyable: boolean
  /** Ids of later models in the same line. */
  newer: number[]
}

/** One line of /data/phones.json, kept short because every search and finder visit loads the file. */
export type CatalogLine = [
  id: number, brand: string, name: string, display: string, slug: string, price: number | null, image: string | null, score: number | null,
  camera: number | null, speed: number | null, battery: number | null, screen: number | null, build: number | null,
  inches: number | null, grams: number | null, watts: number | null, foldable: 0 | 1, released: number, buyable: 0 | 1, newer: number[],
]

export interface CatalogFile { images: string; phones: CatalogLine[] }

/** Most photos share one address prefix, which is stored once. */
export function packCatalog(phones: CatalogPhone[]): CatalogFile {
  const first = phones.find(p => p.main_image_url)?.main_image_url ?? ''
  const images = first.slice(0, first.lastIndexOf('/') + 1)
  const image = (url: string | null) => (url && images && url.startsWith(images) ? url.slice(images.length) : url)
  return {
    images,
    phones: phones.map(p => [
      p.id, p.brand, p.name, p.display_name, p.full_slug, p.price_usd, image(p.main_image_url), p.overall_score,
      p.camera, p.speed, p.battery, p.screen, p.build, p.inches, p.grams, p.watts, p.foldable ? 1 : 0, p.released, p.buyable ? 1 : 0, p.newer,
    ]),
  }
}

export function unpackCatalog(file: CatalogFile): CatalogPhone[] {
  return file.phones.map(([id, brand, name, display_name, full_slug, price_usd, image, overall_score, camera, speed, battery, screen, build, inches, grams, watts, foldable, released, buyable, newer]) => ({
    id, brand, name, display_name, full_slug, path: `/phones/${full_slug}`, price_usd, overall_score,
    main_image_url: image && !/^https?:/.test(image) ? file.images + image : image,
    camera, speed, battery, screen, build, inches, grams, watts, foldable: foldable === 1, released, buyable: buyable === 1, newer: newer ?? [],
  }))
}
