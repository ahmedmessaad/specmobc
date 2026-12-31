// Runs before `next build`. Writes lib/known-slugs.json from the live API: the list of pages the
// static export generates, and the phone slugs the Worker accepts in /compare/a-vs-b.
//
// Any failure aborts the build, so the previous deployment stays live instead of being replaced
// by a site with missing pages.
import { rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.NEXT_PUBLIC_API_URL || 'https://specmob-api-new.onrender.com').replace(/\/+$/, '')
const OUT = fileURLToPath(new URL('../lib/known-slugs.json', import.meta.url))
const LISTS = fileURLToPath(new URL('../lib/known-lists.json', import.meta.url))
const FETCH_CACHE = fileURLToPath(new URL('../.next/cache/fetch-cache', import.meta.url))
const MIN_PHONES = Number(process.env.MIN_PHONES || 600)
const headers = process.env.INTERNAL_API_KEY ? { 'X-Internal-Key': process.env.INTERNAL_API_KEY } : {}

function fail(message) {
  console.error(`[known-slugs] ${message}`)
  process.exit(1)
}

async function get(path) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(90_000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      console.warn(`[known-slugs] ${path} attempt ${attempt} failed: ${err.message}`)
      if (attempt < 4) await new Promise(r => setTimeout(r, 5_000 * attempt))
    }
  }
  return fail(`API unreachable at ${path}`)
}

function build(slugs, brands, categories) {
  const phones = new Set()
  const parts = new Set()
  const names = {}
  for (const row of slugs.phones ?? []) {
    const brand = row.brand_slug
    const slug = row.slug
    if (!brand || !slug || !row.full_slug) continue
    phones.add(row.full_slug)
    const legacy = slug.startsWith(`${brand}-`) ? null : `${brand}-${slug}`
    for (const key of [row.full_slug, slug, legacy]) if (key) parts.add(key)
    if (row.full_slug && row.display_name) names[row.full_slug] = row.display_name
  }
  return {
    phones: [...phones].sort(),
    compareParts: [...parts].sort(),
    names,
    brands: (brands.brands ?? []).map(b => b.brand_slug).filter(Boolean).sort(),
    categories: (categories.categories ?? []).map(c => c.slug).filter(Boolean).sort(),
  }
}

// Next's data cache survives between local builds and would freeze old data into the export.
await rm(FETCH_CACHE, { recursive: true, force: true })

const [slugs, moved, brands, categories] = await Promise.all([
  get('/phones/slugs'),
  get('/phones/redirects'),
  get('/brands?compact=true'),
  get('/categories'),
])

const data = build(slugs, brands, categories)
// Renamed phones: old page path -> new one, and old compare slug -> new one.
data.redirects = Object.fromEntries(moved.redirects.map(r => [r.old_path, r.path]))
data.renamed = Object.fromEntries(moved.redirects.map(r => [r.old_full_slug, r.full_slug]))
if (data.phones.length < MIN_PHONES) fail(`only ${data.phones.length} phones (expected at least ${MIN_PHONES})`)
if (!data.brands.length || !data.categories.length) fail('brand or category list is empty')

// Without this endpoint every phone page would export as "not found" and still deploy.
await get(`/phones/page/${encodeURIComponent(data.phones[0])}`)

await writeFile(OUT, JSON.stringify(data) + '\n')
// The search box needs only the list names, not the whole file.
await writeFile(LISTS, JSON.stringify(data.categories) + '\n')
console.log(
  `[known-slugs] ${data.phones.length} phones, ${data.compareParts.length} compare parts, ` +
  `${data.brands.length} brands, ${data.categories.length} categories, ${moved.redirects.length} redirects`,
)
