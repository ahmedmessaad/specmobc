import { Fragment } from 'react'
import Link from 'next/link'
import PhotoTile from '@/app/components/shared/PhotoTile'
import { api, getCategory, optional } from '@/lib/api'
import { ROUTES } from '@/lib/config'
import { formatUsd } from '@/lib/price'
import type { GuideBlock } from '@/lib/guides/types'
import { tintsFor } from '@/lib/tints'
import type { Phone } from '@/lib/types'

/* ------------------------------------------------------------------ */
/* Inline text: [label](/path) links and **bold**                      */
/* ------------------------------------------------------------------ */

const TOKEN = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g

export function Inline({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter(Boolean)
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) {
          const [, label, href] = link
          return href.startsWith('/')
            ? <Link key={i} href={href} prefetch={false}>{label}</Link>
            : <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        }
        const bold = part.match(/^\*\*([^*]+)\*\*$/)
        if (bold) return <strong key={i}>{bold[1]}</strong>
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Live blocks: phones pulled from the API when the page renders       */
/* ------------------------------------------------------------------ */

function PhoneList({ title, note, phones, href, hrefLabel }: {
  title: string
  note?: string
  phones: Phone[]
  href: string
  hrefLabel: string
}) {
  const tints = tintsFor(phones.map(p => p.id))
  return (
    <aside className="gd-phones" aria-label={title}>
      <h3 className="v3-h3">{title}</h3>
      <ol className="v3-rows">
        {phones.map((p, i) => (
          <li key={p.id}>
            <Link href={p.path} prefetch={false}>
              <PhotoTile phone={p} color={tints[i].tile} />
              <span><b>{p.display_name}</b>{p.overall_score != null && `Scores ${p.overall_score.toFixed(1)}, `}{formatUsd(p.price_usd)}</span>
            </Link>
          </li>
        ))}
      </ol>
      {note && <p className="v3-small">{note}</p>}
      <Link href={href} prefetch={false} className="v3-btn is-line">{hrefLabel}</Link>
    </aside>
  )
}

async function BestBlock({ block }: { block: Extract<GuideBlock, { t: 'best' }> }) {
  const limit = block.limit ?? 3
  const res = await optional(api.phones.recommend({ budget: block.budget, limit }))
  const phones = (res?.phones ?? []).slice(0, limit)
  if (!phones.length) return null
  return (
    <PhoneList
      title={block.title}
      note={block.note}
      phones={phones}
      href={ROUTES.pick}
      hrefLabel="Rank by your own priorities"
    />
  )
}

async function RankingBlock({ block }: { block: Extract<GuideBlock, { t: 'ranking' }> }) {
  const limit = block.limit ?? 3
  const data = await getCategory(block.category, { limit })
  const phones = (data?.phones ?? []).slice(0, limit)
  if (!data || !phones.length) return null
  return (
    <PhoneList
      title={block.title}
      note={(block as { note?: string }).note}
      phones={phones}
      href={data.path}
      hrefLabel="See the full ranking"
    />
  )
}

/* ------------------------------------------------------------------ */
/* Article body                                                        */
/* ------------------------------------------------------------------ */

export default function GuideBody({ blocks }: { blocks: GuideBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'h2':
            return <h2 key={i} id={b.id}>{b.text}</h2>
          case 'p':
            return <p key={i}><Inline text={b.text} /></p>
          case 'note':
            return <p key={i} className="gd-note"><Inline text={b.text} /></p>
          case 'ul':
            return (
              <ul key={i}>
                {b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
              </ul>
            )
          case 'table':
            return (
              <div key={i} className="gd-table">
                <table>
                  <thead>
                    <tr>{b.head.map((h, j) => <th key={j} scope="col">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, r) => (
                      <tr key={r}>{row.map((cell, c) => <td key={c}><Inline text={cell} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'best':
            return <BestBlock key={i} block={b} />
          case 'ranking':
            return <RankingBlock key={i} block={b} />
          default:
            return null
        }
      })}
    </>
  )
}
