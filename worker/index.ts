// Runs only when no static file matches, plus the run_worker_first routes in wrangler.jsonc.
// Matched files are served by Cloudflare without invoking this code.
import known from '../lib/known-slugs.json'
import { MAX_COMPARE, PAIR_SEPARATOR } from '../lib/routing'

declare const HTMLRewriter: {
  new (): {
    on(selector: string, handlers: { element(el: {
      setAttribute(name: string, value: string): void
      setInnerContent(content: string): void
    }): void }): InstanceType<typeof HTMLRewriter>
    transform(res: Response): Response
  }
}

interface Env {
  ASSETS: { fetch(input: Request | URL): Promise<Response> }
}

const PERMANENT = 308
const SLUG = /^[a-z0-9][a-z0-9._+-]*$/
const MAX_SLUG_LEN = 100
const COMPARE = /^\/compare\/([^/]+)\/?$/
const SHELL = '/compare-view'

const KNOWN = known as unknown as {
  phones: string[] | null
  brands: string[] | null
  compareParts: string[] | null
  names?: Record<string, string>
  redirects?: Record<string, string>
  renamed?: Record<string, string>
}
const COMPARE_PARTS = new Set(KNOWN.compareParts ?? [])
const PHONES = new Set(KNOWN.phones ?? [])
const BRANDS = new Set(KNOWN.brands ?? [])

const GONE = 'gone'
const MOVED: Record<string, string> = {
  '/pick': '/phone-finder',
  '/phones': '/brands',
  '/best/battery-life': '/best/battery-life-phones',
  '/best/fast-charging': '/best/fast-charging-phones',
  '/best/lightweight': '/best/lightweight-phones',
  '/best/foldables': '/best/foldable-phones',
  '/best/water-resistant': '/best/water-resistant-phones',
  '/best/under-300': '/best/phones-under-300',
  '/best/under-500': '/best/phones-under-500',
  '/best/under-700': '/best/phones-under-700',
}

/** Old address to its new page. A phone or brand that no longer exists is "gone", never sent to an unrelated page. */
function newAddress(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, '')
  const moved = KNOWN.redirects?.[path] ?? MOVED[path]
  if (moved) return moved
  if (path === '/guide' || path.startsWith('/guide/')) return path.replace('/guide', '/guides')

  const old = path.match(/^\/brand\/([^/]+)(?:\/([^/]+))?$/)
  if (!old) return null
  let brand: string
  let model: string | undefined
  try {
    brand = decodeURIComponent(old[1]).toLowerCase()
    model = old[2] && decodeURIComponent(old[2]).toLowerCase()
  } catch {
    return GONE
  }
  if (!model) return BRANDS.has(brand) ? `/brands/${brand}` : GONE
  const full = model.startsWith(`${brand}-`) ? model : `${brand}-${model}`
  const slug = KNOWN.renamed?.[full] ?? full
  return PHONES.has(slug) ? `/phones/${slug}` : GONE
}

const text = (status: number, body: string) =>
  new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  })

const redirect = (path: string, url: URL) => Response.redirect(new URL(path, url).href, PERMANENT)

const isGone = (pathname: string) =>
  /^\/sitemap-(rest|main|gone)\.xml$/.test(pathname) ||
  pathname === '/trade-in' ||
  pathname === '/tradein-estimate' ||
  pathname.startsWith('/trade-in/')

function legacyHomeRedirect(url: URL): Response | null {
  const compare = url.searchParams.get('compare')
  if (compare) return redirect(`/compare/${encodeURIComponent(compare)}`, url)

  const q = url.searchParams.get('q')
  if (q) return redirect(`/search?q=${encodeURIComponent(q)}`, url)

  const brand = url.searchParams.get('brand')?.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return brand ? redirect(BRANDS.has(brand) ? `/brands/${brand}` : '/brands', url) : null
}

function splitPair(segment: string): { raw: string; parts: string[] } | null {
  try {
    const raw = decodeURIComponent(segment)
    return { raw, parts: raw.toLowerCase().split(PAIR_SEPARATOR).map(p => p.trim()).filter(Boolean) }
  } catch {
    return null
  }
}

const pairExists = (parts: string[]) =>
  parts.length >= 1 &&
  parts.length <= MAX_COMPARE &&
  parts.every(p => p.length <= MAX_SLUG_LEN && SLUG.test(p) && COMPARE_PARTS.has(p))

const withHeader = (res: Response, name: string, value: string, status = res.status) => {
  const headers = new Headers(res.headers)
  headers.set(name, value)
  return new Response(res.body, { status, headers })
}

async function notFound(url: URL, env: Env, status = 404): Promise<Response> {
  const page = await env.ASSETS.fetch(new URL('/404', url))
  return withHeader(page, 'X-Robots-Tag', 'noindex', status)
}

async function asset(request: Request, url: URL, env: Env): Promise<Response> {
  const res = await env.ASSETS.fetch(request)
  if (res.status !== 404) return res
  // Router payloads and missing files do not need the HTML page.
  return /\.[a-z0-9]+$/i.test(url.pathname) ? text(404, 'Not found') : notFound(url, env)
}

/** Link previews do not run JavaScript, so the shared shell needs the pair's own tags. */
function withPairMeta(res: Response, parts: string[], url: URL): Response {
  const names = parts.map(p => KNOWN.names?.[p])
  if (names.length < 2 || names.some(n => !n)) return res

  const title = `${names.join(' vs ')} | Specmob`
  const description = `${names.join(' vs ')}: specs, prices and scores compared side by side.`
  const image = new URL('/og-compare.png', 'https://www.specmob.com').href
  const href = `https://www.specmob.com${url.pathname}`

  const content = (value: string) => ({ element: (el: { setAttribute(n: string, v: string): void }) => el.setAttribute('content', value) })
  let rewriter = new HTMLRewriter().on('head > title', { element: el => el.setInnerContent(title) })
  for (const [selector, value] of [
    ['meta[property="og:title"]', title], ['meta[name="twitter:title"]', title],
    ['meta[name="description"]', description], ['meta[property="og:description"]', description],
    ['meta[name="twitter:description"]', description], ['meta[property="og:url"]', href],
    ['meta[property="og:image"]', image], ['meta[name="twitter:image"]', image],
  ]) rewriter = rewriter.on(selector, content(value))
  return rewriter.transform(res)
}

async function comparePair(segment: string, url: URL, env: Env): Promise<Response> {
  const pair = splitPair(segment)
  if (!pair) return notFound(url, env)
  const parts = pair.parts.map(p => KNOWN.renamed?.[p] ?? p)
  if (!pairExists(parts)) return notFound(url, env)

  const renamed = parts.some((p, i) => p !== pair.parts[i])
  const distinct = parts.length >= 2 && new Set(parts).size === parts.length
  const canonical = (distinct ? [...parts].sort() : parts).join(PAIR_SEPARATOR)
  if (renamed || (distinct && canonical !== pair.raw)) return redirect(`/compare/${canonical}${url.search}`, url)

  const shell = await env.ASSETS.fetch(new URL(SHELL, url))
  return withPairMeta(withHeader(shell, 'X-Robots-Tag', 'noindex, follow'), parts, url)
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const { pathname } = url

    // The country Cloudflare sees, so the site can show the right store and currency. Nothing is stored.
    if (pathname === '/geo') {
      const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null
      return Response.json({ country }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
    }

    const moved = newAddress(pathname)
    if (moved === GONE) return notFound(url, env, 410)
    if (moved) return redirect(`${moved}${url.search}`, url)

    if (isGone(pathname)) return text(410, 'Gone')

    // The asset server answers a literal "+" with a redirect to "%2B", but canonical URLs use "+".
    if (pathname.includes('+')) {
      const encoded = new URL(url)
      encoded.pathname = pathname.replaceAll('+', '%2B')
      const res = await env.ASSETS.fetch(new Request(encoded, request))
      if (res.status !== 404) return res
    }

    if (pathname === '/') {
      const legacy = legacyHomeRedirect(url)
      if (legacy) return legacy
      const home = await env.ASSETS.fetch(request)
      return url.search || url.hostname.endsWith('.workers.dev') ? withHeader(home, 'X-Robots-Tag', 'noindex, follow') : home
    }

    const compare = pathname.match(COMPARE)
    // A missing .txt is the router asking for a page payload. A 404 makes it load the URL as a document.
    if (compare && !compare[1].endsWith('.txt')) return comparePair(compare[1], url, env)

    return asset(request, url, env)
  },
}

export default worker
