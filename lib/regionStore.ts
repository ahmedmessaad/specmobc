'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '@/lib/api'
import { isLikelyBot } from '@/lib/bot'
import { DEFAULT_REGION, findRegion, setStoredRegion } from '@/lib/region'
import { currencyFor } from '@/lib/stores'
import type { ExchangeRates } from '@/lib/types'

interface RegionContextType {
  region: string
  setRegion: (region: string) => void
  rates: ExchangeRates | null
}

const RegionContext = createContext<RegionContextType | undefined>(undefined)

/** `initialRates` are saved into the page at build time, so prices still convert when the API is asleep. */
export function RegionProvider({ children, initialRates }: { children: React.ReactNode; initialRates: ExchangeRates | null }) {
  // The first render must match the static HTML, so the visitor's country is applied right after it.
  const [region, setRegionState] = useState<string>(DEFAULT_REGION)
  const [rates, setRates] = useState(initialRates)
  const builtDay = initialRates?.day ?? ''

  useEffect(() => {
    if (isLikelyBot()) return
    let cancelled = false
    findRegion().then(found => {
      if (cancelled) return
      setRegionState(found)
      if (currencyFor(found) === 'USD') return
      api.rates()
        .then(latest => { if (!cancelled && latest.day && latest.day >= builtDay) setRates(latest) })
        .catch(() => {})
    })
    return () => { cancelled = true }
  }, [builtDay])

  const setRegion = useCallback((next: string) => {
    const upper = next.toUpperCase()
    setRegionState(upper)
    setStoredRegion(upper)
  }, [])

  const value = useMemo(() => ({ region, setRegion, rates }), [region, setRegion, rates])

  return React.createElement(RegionContext.Provider, { value }, children)
}

export function useRegion() {
  const context = useContext(RegionContext)
  if (!context) {
    throw new Error('useRegion must be used within a RegionProvider')
  }
  return context
}
