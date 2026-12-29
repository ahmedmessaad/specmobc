import Link from 'next/link'
import { getGuide } from '@/lib/guides'
import { GUIDE_ROUTES } from '@/lib/guides/routes'

/** Up to three guides as plain rows, with a link to all of them. */
export default function GuideCards({ slugs, title }: { slugs: string[]; title: string }) {
  const guides = slugs.flatMap(s => getGuide(s) ?? []).slice(0, 3)
  if (!guides.length) return null
  return (
    <section className="v3-sec">
      <div className="v3-wrap v3-two">
        <h2 className="v3-h2">{title}</h2>
        <ul className="v3-rows">
          {guides.map(g => <li key={g.slug}><Link prefetch={false} href={GUIDE_ROUTES.article(g.slug)}><span><b>{g.title}</b></span></Link></li>)}
          <li><Link prefetch={false} href={GUIDE_ROUTES.index}><span><b>All guides</b></span></Link></li>
        </ul>
      </div>
    </section>
  )
}
