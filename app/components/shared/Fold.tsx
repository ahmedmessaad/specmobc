import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export function Fold({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open}>
      <summary><h3 className="v3-h3">{title}</h3><ChevronDown size={22} strokeWidth={2.2} aria-hidden="true" /></summary>
      <div className="v3-fold-in">{children}</div>
    </details>
  )
}

export function QuestionList({ title, items }: { title: string; items: { q: string; a: ReactNode }[] }) {
  if (!items.length) return null
  return (
    <section className="v3-sec">
      <div className="v3-wrap v3-two">
        <h2 className="v3-h2">{title}</h2>
        <div className="v3-fold">{items.map((x, i) => <Fold key={x.q} title={x.q} open={i === 0}><p>{x.a}</p></Fold>)}</div>
      </div>
    </section>
  )
}
