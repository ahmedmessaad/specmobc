import { currencyFor } from './stores'
import type { ExchangeRates, LocalPrice, PhoneMini } from './types'

export const NO_PRICE = 'Check store price'

export function formatUsd(price: number | null | undefined): string {
  return price != null ? `$${Math.round(price).toLocaleString('en-US')}` : NO_PRICE
}

function money(amount: number, currency: string, digits = 0): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount)
}

/** A real store price in the store's own currency. */
export function formatLocal(local: LocalPrice | null | undefined): string | null {
  return local ? money(local.amount, local.currency, Number.isInteger(local.amount) ? 0 : 2) : null
}

/** Converts a price with the last saved daily rates. Null when the visitor already uses that currency or no rate is known. */
export function approxPrice(
  amount: number | null | undefined,
  country: string | null | undefined,
  rates: ExchangeRates | null | undefined,
  from = 'USD',
): string | null {
  const to = currencyFor(country)
  const rate = rates?.rates[to]
  const base = rates?.rates[from]
  if (!amount || to === from || !rate || !base) return null
  return `about ${money(Number(((amount * rate) / base).toPrecision(3)), to)}`
}

export function displayPrice(
  phone: Pick<PhoneMini, 'price_usd'>,
  country?: string | null,
  rates?: ExchangeRates | null,
): { usd: string; local: string | null } {
  return { usd: formatUsd(phone.price_usd), local: approxPrice(phone.price_usd, country, rates) }
}
