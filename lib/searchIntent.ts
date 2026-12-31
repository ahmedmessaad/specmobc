import { ROUTES } from '@/lib/config'
import type { PriorityId } from '@/lib/finder'
import { nearest } from '@/lib/fuzzy'
import lists from './known-lists.json'

export interface SearchIntent {
  label: string
  href: string
  /** Set for price searches, so results can be shown on the spot. */
  budget?: number
  priority?: PriorityId
}

interface Topic {
  /** Ranking slug under ROUTES.category() */
  slug: string
  /** Value passed to /phone-finder as the priority */
  pick: string
  /** Wording used in the suggestion label */
  name: string
  re: RegExp
}

const TOPICS: Topic[] = [
  { slug: 'camera-phones', pick: 'camera', name: 'camera', re: /\b(cameras?|photos?|photography)\b/ },
  { slug: 'battery-life-phones', pick: 'battery', name: 'battery life', re: /\b(batter(y|ies)|battery life)\b/ },
  { slug: 'gaming-phones', pick: 'gaming', name: 'gaming', re: /\b(gaming|gamers?)\b/ },
  { slug: 'fast-charging-phones', pick: 'charging', name: 'fast charging', re: /\b(fast charg(e|ing)|charging)\b/ },
  { slug: 'lightweight-phones', pick: 'lightweight', name: 'lightweight', re: /\b(lightweight|lightest|light)\b/ },
  { slug: 'foldable-phones', pick: 'foldable', name: 'foldable', re: /\b(foldables?|folding|flip|fold)\b/ },
  { slug: 'compact-phones', pick: 'compact', name: 'compact', re: /\b(compact|smallest|small|mini)\b/ },
]

/** The lists that are published right now. */
const LISTS = new Set(lists as string[])

const KEYWORDS = ['camera', 'cameras', 'battery', 'gaming', 'charging', 'lightweight', 'foldable', 'compact', 'under', 'below', 'phones', 'cheap', 'budget']

/** Fixes a one-letter slip in the words that decide the intent, so "camra undr 500" still works. */
const fix = (q: string) => q.split(/\s+/).map(w => (w.length >= 4 ? nearest(w, KEYWORDS) ?? w : w)).join(' ')

/** Words that signal "I want a recommendation", so plain model searches are never hijacked. */
const RANKING_WORDS = /\b(best|top|good|great|cheap|cheapest|budget|under|below|less than|up to|max)\b/

const BUDGET_RE = /(?:under|below|less than|up to|max|budget(?: of)?|<)\s*\$?\s*(\d{1,2},?\d{3}|\d{2,3})\b|\$\s*(\d{1,2},?\d{3}|\d{2,3})\b/

function parseBudget(q: string): number | null {
  const m = q.match(BUDGET_RE)
  const n = m ? Number((m[1] ?? m[2]).replace(',', '')) : NaN
  return Number.isFinite(n) && n >= 50 ? n : null
}

function withParams(path: string, params: Record<string, string | number>): string {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()
  return `${path}${path.includes('?') ? '&' : '?'}${qs}`
}

/**
 * Turns phrases like "best camera under 500" into a destination.
 * Returns null for anything that looks like a normal phone-name search.
 *
 * NOTE: the /phone-finder query parameter names (budget, priority) are defined here and
 * nowhere else. Adjust them if the Phone Finder reads different ones.
 */
export function resolveSearchIntent(raw: string): SearchIntent | null {
  const typed = raw.trim().toLowerCase()
  if (typed.length < 4) return null
  const q = fix(typed)

  if (/^compare\b/.test(q) && !RANKING_WORDS.test(q)) {
    return { label: 'Compare phones', href: '/compare' }
  }

  const budget = parseBudget(q)
  const topic = TOPICS.find(t => t.re.test(q))
  const wantsRanking = RANKING_WORDS.test(q)

  if (!wantsRanking && budget === null) return null

  if (budget !== null) {
    const priority = (topic?.pick === 'gaming' ? 'performance' : topic?.pick) as PriorityId | undefined
    const slug = `${topic ? topic.slug : 'phones'}-under-${budget}`
    return {
      label: `Best ${topic ? `${topic.name} ` : ''}phones under $${budget.toLocaleString('en-US')}`,
      href: LISTS.has(slug) ? ROUTES.category(slug) : withParams(ROUTES.pick, topic ? { budget, priority: topic.pick } : { budget }),
      budget,
      priority,
    }
  }

  if (topic) {
    return { label: `Best ${topic.name} phones`, href: ROUTES.category(topic.slug) }
  }

  if (/^(best|top)\b/.test(q)) {
    return { label: 'Best phones, all rankings', href: ROUTES.best }
  }

  return null
}
