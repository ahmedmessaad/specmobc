import { promisedUpdates } from '@/lib/phoneFit'
import type { ComparedPhone } from '@/lib/catalog'
import { compareScoreOf, isCloseCall, pickWinnerId } from './verdictConfig'

interface Point {
  /** Finishes "Get the X if you want ...". */
  want: string
  /** A full sentence with both facts. */
  say: (mine: string, next: string, rival: string) => string
  get: (p: ComparedPhone) => number | null | undefined
  show: (v: number) => string
  low?: boolean
  /** The smallest lead worth mentioning. */
  lead: number
}

const score = (v: number) => v.toFixed(1)
const POINTS: Point[] = [
  { want: 'to spend less', say: (a, b, r) => `It costs ${a}. The ${r} costs ${b}.`, get: p => p.phone.price_usd, show: v => `$${Math.round(v).toLocaleString('en-US')}`, low: true, lead: 30 },
  { want: 'longer battery life', say: (a, b, r) => `It lasts ${a} hours per charge on the EU label. The ${r} lasts ${b}.`, get: p => p.phone.eu_battery_hours, show: String, lead: 2 },
  { want: 'a better camera', say: (a, b, r) => `Its camera scores ${a}. The ${r} scores ${b}.`, get: p => p.phone.camera_score, show: score, lead: 0.5 },
  { want: 'to zoom in further', say: (a, b, r) => `It has ${a}x optical zoom. The ${r} has ${b}x.`, get: p => p.phone.optical_zoom_x, show: String, lead: 1 },
  { want: 'more speed', say: (a, b, r) => `It scores ${a} for speed. The ${r} scores ${b}.`, get: p => p.phone.performance_score, show: score, lead: 0.5 },
  { want: 'more years of updates', say: (a, b, r) => `Its maker promises ${a} major updates. The ${r} gets ${b}.`, get: p => promisedUpdates(p.specs), show: String, lead: 1 },
  { want: 'a better screen', say: (a, b, r) => `Its screen scores ${a}. The ${r} scores ${b}.`, get: p => p.phone.display_score, show: score, lead: 0.5 },
  { want: 'a lighter phone', say: (a, b, r) => `It weighs ${a} g. The ${r} weighs ${b} g.`, get: p => p.phone.weight_g, show: String, low: true, lead: 10 },
  { want: 'a smaller screen', say: (a, b, r) => `Its screen is ${a} inches. The ${r} has ${b}.`, get: p => p.phone.screen_size, show: String, low: true, lead: 0.2 },
  { want: 'faster charging', say: (a, b, r) => `It charges at up to ${a} W. The ${r} reaches ${b} W.`, get: p => p.phone.fast_charging_w, show: String, lead: 15 },
]

/** Where one phone clearly leads all the others. A missing value never gives another phone the lead. */
function leads(phones: ComparedPhone[], me: ComparedPhone): { want: string; fact: string }[] {
  return POINTS.flatMap(pt => {
    const mine = pt.get(me)
    const rest = phones.filter(p => p !== me).map(p => ({ p, v: pt.get(p) }))
    if (mine == null || !rest.length || rest.some(r => r.v == null)) return []
    const next = rest.sort((a, b) => (pt.low ? (a.v as number) - (b.v as number) : (b.v as number) - (a.v as number)))[0]
    const lead = pt.low ? (next.v as number) - mine : mine - (next.v as number)
    return lead + 1e-9 >= pt.lead ? [{ want: pt.want, fact: pt.say(pt.show(mine), pt.show(next.v as number), next.p.phone.name) }] : []
  })
}

export interface Verdict {
  winner: ComparedPhone | null
  close: boolean
  why: string[]
  others: { phone: ComparedPhone; want: string | null; facts: string[] }[]
}

export function decide(phones: ComparedPhone[], winnerId?: number | null): Verdict {
  const id = winnerId ?? pickWinnerId(phones.map(p => p.phone), compareScoreOf)
  const winner = phones.find(p => p.phone.id === id) ?? null
  const scores = phones.map(p => compareScoreOf(p.phone)).sort((a, b) => b - a)
  const list = (words: string[]) => (words.length < 2 ? words[0] ?? null : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`)
  return {
    winner,
    close: phones.length > 1 && isCloseCall(scores[0], scores[1]),
    why: winner ? leads(phones, winner).slice(0, 3).map(l => l.fact) : [],
    others: phones.filter(p => p !== winner).map(phone => {
      const good = leads(phones, phone).slice(0, 2)
      return { phone, want: list(good.map(g => g.want)), facts: good.map(g => g.fact) }
    }),
  }
}
