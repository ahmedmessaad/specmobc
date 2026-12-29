import type { ReactNode } from 'react'
import JsonLd from '@/app/components/JsonLd'
import Crumbs from '@/app/components/shared/Crumbs'
import Page from '@/app/components/shared/Page'
import { ROUTES } from '@/lib/config'
import { COMPANY_PAGES, type CompanyPageKey } from '@/lib/companyPages'
import { buildBreadcrumbList } from '@/lib/structuredData'

interface Props {
  current: CompanyPageKey
  title: string
  lede?: ReactNode
  meta?: ReactNode
  toc?: readonly { id: string; label: string }[]
  /** Set to false when the page already emits its own BreadcrumbList. */
  breadcrumbSchema?: boolean
  children: ReactNode
}

export default function CompanyShell({ current, title, lede, meta, toc = [], breadcrumbSchema = true, children }: Props) {
  const page = COMPANY_PAGES[current]
  return (
    <Page>
      {breadcrumbSchema && <JsonLd data={buildBreadcrumbList([{ name: 'Home', path: ROUTES.home }, { name: page.label, path: page.href }])} />}
      <div className="v3-wrap">
        <Crumbs items={[{ name: page.label }]} />
        <header className="v3-head co-head">
          <h1 className="v3-h1">{title}</h1>
          {lede}
          {meta && <p className="v3-small co-meta">{meta}</p>}
        </header>
        <div className="gd-cols">
          <nav className="gd-toc" aria-label="On this page">
            {toc.length > 1 && <><h2>On this page</h2><ul>{toc.map(item => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}</ul></>}
          </nav>
          <div className="gd-body">{children}</div>
        </div>
      </div>
    </Page>
  )
}
