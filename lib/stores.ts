// Which Amazon store and currency a visitor gets. The API mirrors EUROPE in catalog.py.
export type StoreRegion = 'US' | 'GB' | 'DE' | 'CA' | 'AU'

export const STORES: readonly { region: StoreRegion; host: string }[] = [
  { region: 'US', host: 'amazon.com' },
  { region: 'GB', host: 'amazon.co.uk' },
  { region: 'DE', host: 'amazon.de' },
  { region: 'CA', host: 'amazon.ca' },
  { region: 'AU', host: 'amazon.com.au' },
]

const TAG = 'specmob-20'
const EUROPE = new Set('DE AT BE BG CH CY CZ DK EE ES FI FR GR HR HU IE IS IT LI LT LU LV MC MT NL NO PL PT RO SE SI SK'.split(' '))
const CURRENCY: Record<string, string> = {
  GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', JP: 'JPY', SG: 'SGD', HK: 'HKD', KR: 'KRW', MY: 'MYR', TH: 'THB', PH: 'PHP', ID: 'IDR',
  IN: 'INR', CN: 'CNY', IL: 'ILS', TR: 'TRY', ZA: 'ZAR', MX: 'MXN', BR: 'BRL',
  CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON',
}

/** Own store for the UK, Canada and Australia, amazon.de for the rest of Europe, amazon.com for everyone else. */
export function storeFor(country: string | null | undefined): StoreRegion {
  const c = country?.toUpperCase() ?? ''
  if (c === 'GB' || c === 'CA' || c === 'AU') return c
  return EUROPE.has(c) ? 'DE' : 'US'
}

export function currencyFor(country: string | null | undefined): string {
  const c = country?.toUpperCase() ?? ''
  return CURRENCY[c] ?? (EUROPE.has(c) ? 'EUR' : 'USD')
}

/**
 * Canada and Australia have no checked product links yet, so their visitors get a search on their own store.
 * It is labelled "Find on", never "Buy".
 */
export function localStoreSearch(country: string | null | undefined, phoneName: string): { host: string; url: string } | null {
  const store = storeFor(country)
  if (store !== 'CA' && store !== 'AU') return null
  const host = STORES.find(s => s.region === store)!.host
  return { host, url: `https://www.${host}/s?${new URLSearchParams({ k: phoneName, tag: TAG })}` }
}
