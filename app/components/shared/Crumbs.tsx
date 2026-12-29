import type { ReactNode } from 'react'
import Link from 'next/link'
import { ROUTES } from '@/lib/config'

/** The last item is the current page. */
export default function Crumbs({ items, children }: { items: { name: string; path?: string }[]; children?: ReactNode }) {
  return (
    <div className="v3-crumb">
      <nav aria-label="Breadcrumb">
        <ol>
          <li><Link href={ROUTES.home}>Home</Link></li>
          {items.map(i => <li key={i.name} aria-current={i.path ? undefined : 'page'}>{i.path ? <Link href={i.path}>{i.name}</Link> : i.name}</li>)}
        </ol>
      </nav>
      {children}
    </div>
  )
}
