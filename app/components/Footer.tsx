import Link from 'next/link'
import { Instagram } from 'lucide-react'
import { ROUTES } from '@/lib/config'
import { GUIDE_ROUTES } from '@/lib/guides/routes'
import FeedbackTrigger from './FeedbackTrigger'
import Logo from './Logo'
import FeedbackModal from './FeedbackModal'

interface FooterLink {
  label: string
  href: string
}

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Explore',
    links: [
      { label: 'Brands', href: ROUTES.brands },
      { label: 'Compare', href: ROUTES.compare },
      { label: 'Guides', href: GUIDE_ROUTES.index },
      { label: 'Trade-in value', href: ROUTES.tradein },
    ],
  },
  {
    title: 'Rankings',
    links: [
      { label: 'Camera', href: ROUTES.category('camera-phones') },
      { label: 'Battery life', href: ROUTES.category('battery-life-phones') },
      { label: 'Gaming', href: ROUTES.category('gaming-phones') },
      { label: 'Under $500', href: ROUTES.category('phones-under-500') },
    ],
  },
  {
    title: 'Specmob',
    links: [
      { label: 'About Specmob', href: ROUTES.about },
      { label: 'How we score', href: ROUTES.methodology },
      { label: 'Contact Specmob', href: ROUTES.contact },
      { label: 'Fund Specmob', href: ROUTES.fund },
    ],
  },
]

const LEGAL: FooterLink[] = [
  { label: 'Privacy policy', href: ROUTES.privacy },
  { label: 'Terms of use', href: ROUTES.terms },
]

const SOCIALS = [
  { key: 'x', label: 'X', href: 'https://x.com/specmobplatform' },
  { key: 'instagram', label: 'Instagram', href: 'https://instagram.com/specmobplatform' },
] as const

const CSS = `
.ft { margin-top: 104px; padding: 52px 0 40px; background: #F3F4F5; color: var(--text-1); }
.ft-wrap { max-width: var(--max-w); margin: 0 auto; padding: 0 var(--page-px); }
.ft-main { display: grid; grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr)); gap: 40px 32px; }
.ft-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
.ft-social { display: flex; gap: 8px; }
.ft-social a { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #8B919A; border-radius: 12px; background: #fff; }
.ft-social a:hover { border-color: var(--text-1); }
.ft-label { margin-bottom: 6px; font-size: 16px; font-weight: 650; }
.ft-list { list-style: none; }
.ft-link { display: inline-flex; align-items: center; min-height: 42px; font-size: 16px; }
.ft-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.ft-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px 32px; margin-top: 36px; padding-top: 20px; border-top: 1px solid #C9CDD3; font-size: 14px; line-height: 1.6; color: #565C66; }
.ft-bar a { text-decoration: underline; text-underline-offset: 3px; }
.ft-legal { display: flex; gap: 20px; }
@media (max-width: 960px) {
  .ft { margin-top: 72px; padding: 36px 0 32px; }
  .ft-main { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 20px; }
  .ft-main > :first-child { grid-column: 1 / -1; }
  .ft-link { min-height: 44px; }
}
`

function XIcon() {
  return (
    <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="ft" aria-label="Site footer">
      <div className="ft-wrap">
        <div className="ft-main">
          <div>
            <Logo size={40} />
            <div className="ft-actions">
              <FeedbackTrigger variant="footer" />
              <div className="ft-social">
                {SOCIALS.map(s => (
                  <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    {s.key === 'x' ? <XIcon /> : <Instagram size={15} aria-hidden="true" />}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {COLUMNS.map(col => (
            <nav key={col.title} aria-label={col.title}>
              <div className="ft-label">{col.title}</div>
              <ul className="ft-list">
                {col.links.map(l => (
                  <li key={l.href}>
                    <Link prefetch={false} href={l.href} className="ft-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ft-bar">
          <p>
            &copy; {new Date().getFullYear()} Specmob. As an Amazon Associate I earn from qualifying purchases.{' '}
            <Link prefetch={false} href={`${ROUTES.terms}#affiliate`}>About affiliate links</Link>
          </p>
          <div className="ft-legal">
            {LEGAL.map(l => <Link key={l.href} prefetch={false} href={l.href}>{l.label}</Link>)}
          </div>
        </div>
      </div>

      <FeedbackModal />
      <style>{CSS}</style>
    </footer>
  )
}