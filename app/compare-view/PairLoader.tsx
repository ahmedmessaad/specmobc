'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import CompareClient from '@/app/components/compare/CompareClient'
import Loading from '@/app/compare/[phones]/loading'
import { getComparePair } from '@/lib/api'
import { ROUTES, parsePairSlug } from '@/lib/config'
import { c, f } from '@/lib/tokens'
import { decodeSlug } from '@/lib/routing'
import type { ComparePayload } from '@/lib/types'

type State =
  | { status: 'loading' }
  | { status: 'ready'; data: ComparePayload }
  | { status: 'missing' }
  | { status: 'error' }

const action: React.CSSProperties = {
  display: 'inline-block', padding: '12px 22px', background: c.text1, color: '#fff', border: 0,
  borderRadius: 'var(--r-md)', fontWeight: 600, fontSize: 14, cursor: 'pointer', textDecoration: 'none',
}

export default function PairLoader({ guides }: { guides: React.ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(async () => {
    setState({ status: 'loading' })
    const slug = decodeSlug(window.location.pathname.split('/')[2] ?? '')
    if (!parsePairSlug(slug).length) return window.location.replace(ROUTES.compare)

    try {
      const res = await getComparePair(slug)
      if (!res) return setState({ status: 'missing' })
      if ('redirect' in res) return window.location.replace(res.redirect)

      if (res.canonical.path !== `/compare/${slug}`) window.history.replaceState(null, '', res.canonical.path)
      document.title = `${res.phones.map(p => p.display_name).join(' vs ')} | Specmob`
      setState({ status: 'ready', data: res })
    } catch {
      setState({ status: 'error' })
    }
  }, [])

  useEffect(() => { void load() }, [load])

  if (state.status === 'loading') return <Loading />

  if (state.status === 'ready') {
    const { data } = state
    return (
      <CompareClient
        initialPhones={data.phones}
        initialVerdict={data.verdict}
        initialWinnerId={data.winner_id}
        nextSteps={data.next_steps}
        guides={guides}
      />
    )
  }

  return (
    <main style={{ minHeight: '80vh', background: c.bg, display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 16, padding: '48px var(--page-px)', textAlign: 'center' }}>
      <h1 style={{ fontFamily: f.serif, fontSize: 32, color: c.text1, margin: 0 }}>
        {state.status === 'missing' ? 'Comparison not found' : 'Could not load this comparison'}
      </h1>
      {state.status === 'error'
        ? <button type="button" style={action} onClick={() => void load()}>Try again</button>
        : <Link href={ROUTES.compare} style={action}>Start a new comparison</Link>}
    </main>
  )
}
