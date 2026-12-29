'use client'

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { analytics } from '@/lib/analytics'
import { loadCatalog, searchCatalog } from '@/lib/catalog'
import type { CatalogPhone } from '@/lib/catalogRow'
import { ROUTES } from '@/lib/config'
import { resolveSearchIntent } from '@/lib/searchIntent'
import { tintsFor } from '@/lib/tints'
import CompareButton from './CompareButton'
import PhotoTile from './PhotoTile'

interface Props {
  big?: boolean
  placeholder?: string
  inputRef?: RefObject<HTMLInputElement | null>
  autoFocus?: boolean
  /** Choose a phone instead of opening its page. */
  onPick?: (phone: CatalogPhone) => void
  exclude?: number[]
  /** Called when the visitor leaves the box: Escape, or a link was followed. */
  onDone?: () => void
}

export default function SearchBox({ big, placeholder = 'Search phones', inputRef, autoFocus, onPick, exclude = [], onDone }: Props) {
  const router = useRouter()
  const listId = useId()
  const own = useRef<HTMLInputElement>(null)
  const input = inputRef ?? own
  const root = useRef<HTMLFormElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState<CatalogPhone[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = () => { if (!all) loadCatalog().then(p => { setAll(p); setFailed(false) }).catch(() => setFailed(true)) }

  useEffect(() => { if (autoFocus) input.current?.focus() }, [autoFocus, input])

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const term = query.trim()
  const hits = useMemo(() => (all ? searchCatalog(all, term, 20).filter(p => !exclude.includes(p.id)).slice(0, 6) : []), [all, term, exclude])
  const intent = onPick ? null : resolveSearchIntent(term)
  const tints = tintsFor(hits.map(p => p.id))

  const finish = () => { setOpen(false); setQuery(''); onDone?.() }
  const pick = (p: CatalogPhone) => { analytics.searchSelect(term, p); finish(); onPick?.(p) }

  const submit = () => {
    if (!term) return
    if (onPick) { if (hits[0]) pick(hits[0]); return }
    analytics.search(term, hits.length)
    finish()
    const exact = hits.find(p => [p.display_name, p.name].some(n => n.toLowerCase() === term.toLowerCase()))
    router.push(intent?.href ?? exact?.path ?? ROUTES.search(term))
  }

  // Arrow keys walk through the suggestions, Escape closes them.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); input.current?.focus(); onDone?.(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const stops = [input.current, ...(root.current?.querySelectorAll<HTMLElement>('[data-hit]') ?? [])].filter((x): x is HTMLElement => !!x)
    const at = stops.indexOf(document.activeElement as HTMLElement)
    const next = stops[at + (e.key === 'ArrowDown' ? 1 : -1)]
    if (next) { e.preventDefault(); next.focus() }
  }

  return (
    <form ref={root} role="search" className={`sb${big ? ' is-big' : ''}`} onKeyDown={onKeyDown} onSubmit={e => { e.preventDefault(); submit() }}>
      <div className="sb-box">
        <Search size={big ? 24 : 20} strokeWidth={2.2} aria-hidden="true" />
        <input
          ref={input}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label={placeholder}
          aria-controls={listId}
          placeholder={placeholder}
          value={query}
          onFocus={() => { load(); setOpen(true) }}
          onChange={e => { load(); setQuery(e.target.value); setOpen(true) }}
        />
        {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); input.current?.focus() }}><X size={18} strokeWidth={2.4} aria-hidden="true" /></button>}
      </div>
      <div id={listId} className="sb-list" hidden={!open || !term}>
        {open && term && (
          <ul>
            {intent && <li><Link data-hit href={intent.href} onClick={finish}><span><b>{intent.label}</b></span></Link></li>}
            {hits.map((p, i) => {
              const inside = <><PhotoTile phone={p} color={tints[i].tile} /><span><b>{p.display_name}</b></span></>
              return (
                <li key={p.id}>
                  {onPick
                    ? <button type="button" data-hit onClick={() => pick(p)}>{inside}</button>
                    : <><Link data-hit href={p.path} prefetch={false} onClick={() => { analytics.searchSelect(term, p); finish() }}>{inside}</Link><CompareButton phone={p} className="v3-btn is-line is-small" /></>}
                </li>
              )
            })}
            {!hits.length && !intent && (
              <li className="sb-msg" role="status">{failed ? 'Search could not load. Check your connection and try again.' : all ? 'No phone with that name. Try a brand or a model, like "Pixel 10".' : 'Loading phones'}</li>
            )}
          </ul>
        )}
      </div>
    </form>
  )
}
