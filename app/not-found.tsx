import Link from 'next/link'
import Page from '@/app/components/shared/Page'
import SearchBox from '@/app/components/shared/SearchBox'
import { ROUTES } from '@/lib/config'

export default function NotFound() {
  return (
    <Page>
      <div className="v3-wrap st">
        <h1 className="v3-h1">We could not find this page</h1>
        <p className="v3-lead">The address may be wrong, or we no longer list this phone.</p>
        <SearchBox big placeholder="Search for a phone" />
        <div className="st-act">
          <Link href={ROUTES.pick} className="v3-btn">Open Phone Finder</Link>
          <Link href={ROUTES.best} className="v3-btn is-line">Best phones</Link>
          <Link href={ROUTES.home} className="v3-btn is-line">Home</Link>
        </div>
      </div>
    </Page>
  )
}
