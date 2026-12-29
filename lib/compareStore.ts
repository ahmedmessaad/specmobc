'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { analytics } from '@/lib/analytics'
import type { CardPhone } from '@/lib/catalogRow'
import { MAX_COMPARE } from '@/lib/routing'

const KEY = 'specmob:compare'

interface CompareState {
  phones: CardPhone[]
  /** True once phones saved earlier in this visit have been read. */
  ready: boolean
  add: (phone: CardPhone) => void
  remove: (id: number) => void
  set: (phones: CardPhone[]) => void
}

const CompareContext = createContext<CompareState | undefined>(undefined)

const slim = (p: CardPhone): CardPhone => ({
  id: p.id, brand: p.brand, name: p.name, display_name: p.display_name, full_slug: p.full_slug, path: p.path,
  price_usd: p.price_usd, main_image_url: p.main_image_url, overall_score: p.overall_score,
})

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [phones, setPhones] = useState<CardPhone[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as CardPhone[]
      if (Array.isArray(saved)) setPhones(now => (now.length ? now : saved.slice(0, MAX_COMPARE)))
    } catch { /* storage is off: the list lasts until the page reloads */ }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try { sessionStorage.setItem(KEY, JSON.stringify(phones)) } catch { /* storage is off */ }
  }, [phones, ready])

  const add = useCallback((phone: CardPhone) => {
    setPhones(now => {
      if (now.length >= MAX_COMPARE || now.some(p => p.id === phone.id)) return now
      analytics.compareAddPhone(phone, now.length + 1)
      return [...now, slim(phone)]
    })
  }, [])
  const remove = useCallback((id: number) => setPhones(now => now.filter(p => p.id !== id)), [])
  const set = useCallback((next: CardPhone[]) => setPhones(next.slice(0, MAX_COMPARE).map(slim)), [])

  const value = useMemo(() => ({ phones, ready, add, remove, set }), [phones, ready, add, remove, set])
  return React.createElement(CompareContext.Provider, { value }, children)
}

export function useCompare(): CompareState {
  const context = useContext(CompareContext)
  if (!context) throw new Error('useCompare must be used within a CompareProvider')
  return context
}
