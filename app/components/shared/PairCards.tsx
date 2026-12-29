import Link from 'next/link'
import { ROUTES } from '@/lib/config'
import type { CardPhone } from '@/lib/catalogRow'
import { tintsFor } from '@/lib/tints'
import PhotoTile from './PhotoTile'

/** Links to ready comparisons, with both phones side by side. */
export default function PairCards({ title, pairs, note }: { title: string; pairs: CardPhone[][]; note?: string }) {
  if (!pairs.length) return null
  return (
    <section className="v3-sec">
      <div className="v3-wrap">
        <h2 className="v3-h2">{title}</h2>
        {note && <p className="v3-lead pr-note">{note}</p>}
        <ul className="pr">
          {pairs.map(pair => {
            const tints = tintsFor(pair.map(p => p.id))
            const path = ROUTES.comparePair(...pair.map(p => p.full_slug))
            return (
              <li key={path}>
                <Link href={path} prefetch={false}>
                  <span className="pr-pics">{pair.map((p, i) => <PhotoTile key={p.id} phone={p} color={tints[i].tile} />)}</span>
                  <h3 className="v3-h3">{pair.map(p => p.display_name).join(' vs ')}</h3>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
