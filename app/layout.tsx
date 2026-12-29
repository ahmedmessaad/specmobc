// app/layout.tsx
import type { Metadata, Viewport } from 'next'
import { Instrument_Sans, Instrument_Serif } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import Script from 'next/script'
import { CompareProvider } from '@/lib/compareStore'
import PageViewTracker from '@/app/components/PageViewTracker'
import './globals.css'
import './v3.css'
import './pages.css'
import { SITE_URL } from '@/lib/config'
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

// Only for the Specmob wordmark.
const wordmark = Instrument_Serif({
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  variable: '--font-wordmark',
  display: 'swap',
})

const SITE_NAME = 'Specmob'
const SITE_DESCRIPTION =
  'Compare phones side by side, find the best one for your budget, and see top 10 lists.'
const SOCIAL_DESCRIPTION = 'Compare up to three phones side by side and see which one to get.'
const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT',
  'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

const CONSENT_DEFAULT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(CONSENT_REGIONS)},wait_for_update:500});`

// Proves to Google that this site belongs to the AdSense account.
const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-1305053412724153'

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
  icons: { icon: '/logored.svg', apple: '/specmob-logo.png' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: '/social-card.png',
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME}: Find the Best Phone for Your Budget`,
    description: SOCIAL_DESCRIPTION,
    images: ['/social-card.png'],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FFFFFF',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const rates = await optional(api.rates())
  return (
    <html lang="en">
      <body className={`${sans.variable} ${wordmark.variable}`}>
        <Script id="consent-default" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT }} />
        <RegionProvider initialRates={rates}>
          <CompareProvider>{children}</CompareProvider>
        </RegionProvider>
        <PageViewTracker />
        <HumanSignal />
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      </body>
    </html>
  )
}
