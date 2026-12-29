// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import Script from 'next/script'
import { ToastProvider } from '@/app/components/Toast'
import { CompareProvider } from '@/lib/compareStore'
import PageViewTracker from '@/app/components/PageViewTracker'
import DataNoticeBanner from '@/app/components/DataNoticeBanner'
import './globals.css'
import './v3.css'
import { SITE_URL } from '@/lib/config'
import { ADSENSE_CLIENT } from '@/lib/adConfig'
import { RegionProvider } from '@/lib/regionStore'
import { api, optional } from '@/lib/api'
import HumanSignal from '@/app/components/HumanSignal'

// Text face. Variable on weight (400 to 700) and width, which v3 headings use.
const sans = Instrument_Sans({
  axes: ['wdth'],
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

// Display face for headings and figures. Variable on weight, optical size and width.
// Kept on the --font-serif variable so every existing heading follows without edits.
const serif = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
  variable: '--font-serif',
  display: 'swap',
})

const SITE_NAME = 'Specmob'
const SITE_DESCRIPTION =
  'Compare phone specs, prices and scores. Ranked on hardware, never on sponsors.'
const SOCIAL_DESCRIPTION = 'Compare phones side-by-side with honest specs and verdicts.'
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

const CONSENT_DEFAULT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});`

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-T7WV2C51YF'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: '2BjsGILrpbCz7V-WHptzI_bToLupKhUujS2aTGUJgQs',
  },
  other: { 'google-adsense-account': ADSENSE_CLIENT },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/logo.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: '/og-image.png',
        width: 1536,
        height: 806,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#121212',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const rates = await optional(api.rates())
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable}`}>
        <Script id="consent-default" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT }} />
        <DataNoticeBanner />
        <RegionProvider initialRates={rates}>
          <ToastProvider>
            <CompareProvider>
              {children}
            </CompareProvider>
          </ToastProvider>
        </RegionProvider>
        <PageViewTracker />
        <HumanSignal />
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      </body>
    </html>
  )
}
