import Link from 'next/link'
import { CONTACT_EMAIL, GUIDE_ROUTES, ROUTES } from '@/lib/config'
import Logo from './Logo'

const COLUMNS = [
  {
    title: 'Find a phone',
    links: [
      { label: 'Phone Finder', href: ROUTES.pick },
      { label: 'Phone Value', href: ROUTES.value },
      { label: 'Compare', href: ROUTES.compare },
      { label: 'Brands', href: ROUTES.brands },
      { label: 'Guides', href: GUIDE_ROUTES.index },
    ],
  },
  {
    title: 'Top 10 lists',
    links: [
      { label: 'Camera phones', href: ROUTES.category('camera-phones') },
      { label: 'Battery life', href: ROUTES.category('battery-life-phones') },
      { label: 'Gaming phones', href: ROUTES.category('gaming-phones') },
      { label: 'Phones under $500', href: ROUTES.category('phones-under-500') },
      { label: 'All lists', href: ROUTES.best },
    ],
  },
  {
    title: 'Specmob',
    links: [
      { label: 'About', href: ROUTES.about },
      { label: 'How we score', href: ROUTES.methodology },
      { label: 'Contact', href: ROUTES.contact },
      { label: 'Fund Specmob', href: ROUTES.fund },
      { label: 'Privacy policy', href: ROUTES.privacy },
      { label: 'Terms of use', href: ROUTES.terms },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="ft">
      <div className="v3-wrap">
        <div className="ft-cols">
          <div className="ft-about">
            <Logo size={38} />
            <p>As an Amazon Associate I earn from qualifying purchases. <Link prefetch={false} href={`${ROUTES.terms}#affiliate`}>About store links</Link></p>
            <p>Wrong spec or price? <a href={`mailto:${CONTACT_EMAIL}?subject=Correction`}>Tell us</a></p>
          </div>
          {COLUMNS.map(col => (
            <nav key={col.title} aria-label={col.title}>
              <h2>{col.title}</h2>
              <ul>{col.links.map(l => <li key={l.href}><Link prefetch={false} href={l.href}>{l.label}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="ft-end">
          &copy; {new Date().getFullYear()} Specmob
          <a href="https://x.com/specmobplatform" target="_blank" rel="noopener noreferrer">X</a>
          <a href="https://instagram.com/specmobplatform" target="_blank" rel="noopener noreferrer">Instagram</a>
        </p>
      </div>
    </footer>
  )
}
