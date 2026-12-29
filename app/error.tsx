'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Logo from '@/app/components/Logo'
import { CONTACT_EMAIL } from '@/lib/config'

/** Stands alone: the normal header could be the part that failed. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('[Specmob] Unhandled error', error.digest ?? '') }, [error])
  return (
    <div className="v3">
      <header className="nb"><div className="v3-wrap nb-in"><Link href="/" className="nb-logo" aria-label="Specmob home"><Logo /></Link></div></header>
      <main className="v3-wrap st">
        <h1 className="v3-h1">This page did not load</h1>
        <p className="v3-lead">Try again. If it keeps happening, <a href={`mailto:${CONTACT_EMAIL}`}>tell us</a>.</p>
        <div className="st-act"><button type="button" className="v3-btn" onClick={reset}>Try again</button><Link href="/" className="v3-btn is-line">Home</Link></div>
      </main>
    </div>
  )
}
