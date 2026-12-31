import type { CategoryDetail, CategoryPhone } from './types'

interface CategoryCopy {
  lead: string
  topic: string
  basis: string
  qualifier?: string
}

const COPY: Record<string, CategoryCopy> = {
  'camera-phones': {
    lead: 'Best camera phones',
    topic: 'best camera phone',
    basis: 'camera hardware',
  },
  'battery-life-phones': {
    lead: 'Best battery life phones',
    topic: 'phone with the longest battery life',
    basis: 'EU label battery life and charging speed',
    qualifier: 'Hours are official EU energy label figures. Phones without a label use an estimate from battery and screen size.',
  },
  'gaming-phones': {
    lead: 'Best gaming phones',
    topic: 'best gaming phone',
    basis: 'gaming performance',
  },
  'fast-charging-phones': {
    lead: 'Fastest charging phones',
    topic: 'fastest-charging phone',
    basis: 'wired charging speed',
    qualifier: 'Wired charging of 45W or more.',
  },
  'lightweight-phones': {
    lead: 'Best lightweight phones',
    topic: 'best lightweight phone',
    basis: 'overall score',
    qualifier: 'Only phones that weigh 180 g or less.',
  },
  'compact-phones': {
    lead: 'Best compact phones',
    topic: 'best compact phone',
    basis: 'overall score',
    qualifier: 'Screens of 6.3in or less that do not fold.',
  },
  'foldable-phones': {
    lead: 'Best foldable phones',
    topic: 'best foldable phone',
    basis: 'overall score',
  },
  'water-resistant-phones': {
    lead: 'Best water-resistant phones',
    topic: 'best water-resistant phone',
    basis: 'overall score',
    qualifier: 'IP67 or better.',
  },
  'phones-under-300': {
    lead: 'Best phones under $300',
    topic: 'best phone under $300',
    basis: 'overall score',
  },
  'phones-under-500': {
    lead: 'Best phones under $500',
    topic: 'best phone under $500',
    basis: 'overall score',
  },
  'phones-under-700': {
    lead: 'Best phones under $700',
    topic: 'best phone under $700',
    basis: 'overall score',
  },
  'phones-under-1000': {
    lead: 'Best phones under $1,000',
    topic: 'best phone under $1,000',
    basis: 'overall score',
  },
}

const DESCRIPTION_BUDGET = 158

/** The list never claims more phones than it shows. */
export const LIST_SIZE = 10
export const topN = (data: CategoryDetail): number => Math.min(LIST_SIZE, data.phones.length)

const firstFit = (candidates: string[], budget: number): string =>
  candidates.find(c => c.length <= budget) ?? candidates[candidates.length - 1]

/** A price-limited list reads like the list it comes from, with the limit added. */
function copyFor(data: CategoryDetail): CategoryCopy {
  const own = COPY[data.slug]
  if (own) return own
  const from = data.parent ? COPY[data.parent] : undefined
  const cap = Number(data.slug.match(/-under-(\d+)$/)?.[1])
  if (!from || !cap) return { lead: data.title, topic: '', basis: 'our scoring' }
  const limit = `under $${cap.toLocaleString('en-US')}`
  return { ...from, lead: `${from.lead} ${limit}`, topic: `${from.topic} ${limit}` }
}

/** Only a short figure, such as "159 g", fits inside a sentence. */
const labelled = (p: CategoryPhone): string =>
  p.metric && p.metric.length <= 12 ? `${p.display_name} (${p.metric})` : p.display_name

export function categoryHeading(data: CategoryDetail, year: number): string {
  const n = topN(data)
  return n >= 3 ? `Top ${n} ${data.title} (${year})` : `${data.title} (${year})`
}

export function categoryLede(data: CategoryDetail): string {
  const top = data.phones.slice(0, 3)
  if (!top.length) return ''
  const { topic, basis, qualifier } = copyFor(data)
  const [first, second, third] = top
  const head = topic ? `The ${topic} right now is the ${labelled(first)}.` : `Number 1 is the ${labelled(first)}.`
  const next = third ? ` Next come the ${labelled(second)} and the ${labelled(third)}.` : second ? ` Next comes the ${labelled(second)}.` : ''
  return `${head}${next} We rank this list on ${basis}.${qualifier ? ` ${qualifier}` : ''}`
}

export function categoryDescription(data: CategoryDetail, year: number): string {
  const top = data.phones.slice(0, 3)
  const { topic, basis } = copyFor(data)
  const n = topN(data)
  if (!top.length) return `${data.title}: ranked on specifications, never on sponsors.`

  // The sentence opens with the number one phone, the way the pages that rank for these
  // queries do, then names the runners-up. The unit (for example "159 g") rides on the
  // first phone only and is the first thing dropped when the text is too long.
  const [first, second, third] = top
  const claim = (name: string) =>
    topic ? `${name} is the ${topic} in ${year}` : `${name} leads our ${data.title} ranking for ${year}`
  const ahead = third
    ? `, ahead of ${second.display_name} and ${third.display_name}`
    : second ? `, ahead of ${second.display_name}` : ''

  return firstFit(
    [
      `${claim(labelled(first))}${ahead}. Top ${n} ranked on ${basis}, never on sponsors.`,
      `${claim(labelled(first))}${ahead}. Top ${n} ranked on ${basis}.`,
      `${claim(first.display_name)}${ahead}. See the top ${n} ranked.`,
      `${claim(first.display_name)}. See the top ${n} ranked.`,
    ],
    DESCRIPTION_BUDGET,
  )
}

const QUESTIONS: Record<string, string> = {
  'battery-life-phones': 'Which phone has the longest battery life in {y}?',
  'water-resistant-phones': 'Which phones have the best water and dust resistance?',
  'camera-phones': 'Which phone has the best camera in {y}?',
}

export function categoryQuestion(data: CategoryDetail, year: number): string | null {
  const custom = QUESTIONS[data.slug]
  if (custom) return custom.replace('{y}', String(year))
  const { topic } = copyFor(data)
  return topic ? `What is the ${topic} in ${year}?` : null
}

export function categoryAnswer(data: CategoryDetail, year: number): string | null {
  const [first, second, third] = data.phones
  if (!first) return null
  const { topic } = copyFor(data)
  const head = topic ? `${labelled(first)} is the ${topic} in ${year}` : `${labelled(first)} is #1 in our ${data.title} ranking for ${year}`
  const tail = third
    ? `, followed by ${labelled(second)} and ${labelled(third)}`
    : second ? `, followed by ${labelled(second)}` : ''
  return `${head}${tail}.`
}
