// Deploy guard: stops an incomplete or oversized export from replacing the live site.
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

const OUT = 'out'
const MAX_FILES = 20_000
const MAX_BYTES = 25 * 1024 * 1024

const problems = []
let files = 0

for (const entry of await readdir(OUT, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  files++
  const path = join(entry.parentPath, entry.name)
  if ((await stat(path)).size > MAX_BYTES) problems.push(`over 25 MiB: ${path}`)
}
if (files > MAX_FILES) problems.push(`${files} files, over the Workers Free limit of ${MAX_FILES}`)

const known = JSON.parse(await readFile('lib/known-slugs.json', 'utf8'))
const required = [
  'index.html', '404.html', 'phone-finder.html', 'phone-value.html', 'guides.html', 'compare-view.html', 'sitemap.xml', 'robots.txt', '_headers', '_redirects',
  ...(known.brands ?? []).map(b => `brands/${b}.html`),
  ...(known.categories ?? []).map(c => `best/${c}.html`),
]
for (const file of required) {
  await stat(join(OUT, file)).catch(() => problems.push(`missing: ${file}`))
}

// A page that exported as "not found" still builds successfully, so look inside every phone and compare page.
const pages = [
  ...(known.phones ?? []).map(p => `phones/${p}.html`),
  ...(await readdir(join(OUT, 'compare'))).filter(f => f.endsWith('.html')).map(f => `compare/${f}`),
  ...(known.categories ?? []).map(c => `best/${c}.html`),
  ...(known.brands ?? []).map(b => `brands/${b}.html`),
]
const broken = []
for (const page of pages) {
  const html = await readFile(join(OUT, page), 'utf8').catch(() => null)
  if (!html || html.includes('NEXT_HTTP_ERROR_FALLBACK;404')) broken.push(page)
}
if (broken.length) console.warn(`[check-export] exported as not found: ${broken.slice(0, 20).join(', ')}`)
// A phone removed mid-build is normal; a systematic failure is not.
if (broken.length > Math.max(3, pages.length * 0.005)) problems.push(`${broken.length} pages exported as not found`)

if (problems.length) {
  console.error(problems.slice(0, 20).join('\n'))
  process.exit(1)
}
console.log(`[check-export] ${files} files, ${required.length} required pages present`)
