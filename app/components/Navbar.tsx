'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { useCompare } from '@/lib/compareStore'
import { GUIDE_ROUTES, MAX_COMPARE, ROUTES } from '@/lib/config'
import Logo from './Logo'
import SearchBox from './shared/SearchBox'

const LINKS = [
  { label: 'Best phones', href: ROUTES.best },
  { label: 'Phone Finder', href: ROUTES.pick },
  { label: 'Compare', href: ROUTES.compare },
  { label: 'Brands', href: ROUTES.brands },
  { label: 'Guides', href: GUIDE_ROUTES.index },
]

export default function Navbar() {
  const pathname = usePathname() ?? ''
  const { phones } = useCompare()
  const [open, setOpen] = useState<'menu' | 'search' | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const count = phones.length
  const compareHref = count >= 2 ? ROUTES.comparePair(...phones.map(p => p.full_slug)) : ROUTES.compare
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? 'page' as const : undefined)

  useEffect(() => { setOpen(null) }, [pathname])

  // "/" or Ctrl+K jumps to the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable]')
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        setOpen('search')
        requestAnimationFrame(() => input.current?.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggle = (what: 'menu' | 'search') => {
    setOpen(o => (o === what ? null : what))
    if (what === 'search') requestAnimationFrame(() => input.current?.focus())
  }

  return (
    <header className={`nb${open === 'search' ? ' is-search' : ''}${pathname === '/' ? ' is-home' : ''}`}>
      <div className="v3-wrap nb-in">
        <Link href={ROUTES.home} className="nb-logo" aria-label="Specmob home"><Logo /></Link>
        <nav className="nb-links" aria-label="Main">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)}>{l.label}</Link>)}
        </nav>
        <div className="nb-search"><SearchBox inputRef={input} onDone={() => setOpen(null)} /></div>
        {count > 0 && (
          <Link href={compareHref} className="nb-tray" aria-label={`Compare: ${count} of ${MAX_COMPARE} phones chosen`}>
            <span>To compare</span><i>{count}/{MAX_COMPARE}</i>
          </Link>
        )}
        <button type="button" className="nb-icon" aria-label="Search" aria-expanded={open === 'search'} onClick={() => toggle('search')}><Search size={24} strokeWidth={2.2} aria-hidden="true" /></button>
        <button type="button" className="nb-icon" aria-label="Menu" aria-expanded={open === 'menu'} onClick={() => toggle('menu')}>{open === 'menu' ? <X size={26} strokeWidth={2.2} aria-hidden="true" /> : <Menu size={26} strokeWidth={2.2} aria-hidden="true" />}</button>
      </div>
      {open === 'menu' && (
        <nav className="nb-menu" aria-label="Menu">
          {LINKS.map(l => <Link key={l.href} href={l.href} aria-current={current(l.href)}>{l.label}</Link>)}
        </nav>
      )}
    </header>
  )
}
