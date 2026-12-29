const CHOSEN_KEY = 'Specmob-region'
const COUNTRY_KEY = 'Specmob-country'
export const DEFAULT_REGION = 'US'

const isCountry = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{2}$/.test(v) && v !== 'XX'

function read(storage: () => Storage, key: string): string | null {
  try {
    const v = storage().getItem(key)
    return isCountry(v) ? v : null
  } catch {
    return null
  }
}

function write(storage: () => Storage, key: string, value: string): void {
  try {
    storage().setItem(key, value)
  } catch {
    // private browsing or full storage: nothing to do
  }
}

export const setStoredRegion = (region: string) => write(() => localStorage, CHOSEN_KEY, region)

/** The visitor's choice, then the country Cloudflare sees (asked once per visit), then the browser language. */
export async function findRegion(): Promise<string> {
  const known = read(() => localStorage, CHOSEN_KEY) ?? read(() => sessionStorage, COUNTRY_KEY)
  if (known) return known
  try {
    const res = await fetch('/geo', { signal: AbortSignal.timeout(4_000) })
    const { country } = (await res.json()) as { country?: unknown }
    if (isCountry(country)) {
      write(() => sessionStorage, COUNTRY_KEY, country)
      return country
    }
  } catch {
    // no answer: use the language below
  }
  const fromLanguage = navigator.language?.match(/-([A-Za-z]{2})$/)?.[1].toUpperCase()
  return isCountry(fromLanguage) ? fromLanguage : DEFAULT_REGION
}
