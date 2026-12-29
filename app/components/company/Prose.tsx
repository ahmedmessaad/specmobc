import type { ReactNode } from 'react'
import Link from 'next/link'

export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return <section><h2 id={id}>{title}</h2>{children}</section>
}

export const H2 = ({ id, children }: { id: string; children: ReactNode }) => <h2 id={id}>{children}</h2>
export const H3 = ({ children }: { children: ReactNode }) => <h3>{children}</h3>
export const P = ({ children }: { children: ReactNode }) => <p>{children}</p>
export const Bullets = ({ items }: { items: ReactNode[] }) => <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
export const Rows = ({ children }: { children: ReactNode }) => <ul className="v3-rows co-rows">{children}</ul>

interface RowProps {
  title: ReactNode
  text?: ReactNode
  end?: ReactNode
  endNote?: ReactNode
  href?: string
}

export function Row({ title, text, end, endNote, href }: RowProps) {
  const inside = (
    <>
      <span><b>{title}</b>{text}</span>
      {(end || endNote) && <span className="co-end"><b>{end}</b>{endNote}</span>}
    </>
  )
  if (!href) return <li><div>{inside}</div></li>
  return <li>{/^(mailto:|https?:)/.test(href) ? <a href={href}>{inside}</a> : <Link href={href}>{inside}</Link>}</li>
}
