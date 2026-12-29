'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import CompareView from '@/app/components/compare/CompareView'
import { loadPhone, type ComparedPhone } from '@/lib/catalog'
import { ROUTES, parsePairSlug } from '@/lib/config'
import { decodeSlug } from '@/lib/routing'

/** Opens any comparison that has no page of its own, from the saved phone files. */
export default function PairLoader() {
  const [state, setState] = useState<ComparedPhone[] | 'loading' | 'failed'>('loading')

  const load = useCallback(async () => {
    setState('loading')
    const slugs = parsePairSlug(decodeSlug(window.location.pathname.split('/')[2] ?? ''))
    if (!slugs.length) return window.location.replace(ROUTES.compare)
    try {
      const phones = await Promise.all(slugs.map(loadPhone))
      document.title = `${phones.map(p => p.phone.display_name).join(' vs ')} | Specmob`
      setState(phones)
    } catch {
      setState('failed')
    }
  }, [])

  useEffect(() => { void load() }, [load])

  if (Array.isArray(state)) return <CompareView initial={state} />
  return (
    <div className="v3-wrap st" role="status">
      {state === 'loading' ? <p className="v3-lead">Loading the comparison</p> : (
        <>
          <h1 className="v3-h1">This comparison could not load</h1>
          <p className="v3-lead">Check your connection and try again, or start a new comparison.</p>
          <div className="st-act"><button type="button" className="v3-btn" onClick={() => void load()}>Try again</button><Link href={ROUTES.compare} className="v3-btn is-line">New comparison</Link></div>
        </>
      )}
    </div>
  )
}
