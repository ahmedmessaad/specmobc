'use client'

import { useEffect, useState } from 'react'
import { amazonStoreOffers } from '@/app/components/phone-detail/StoreLinks'
import { analytics } from '@/lib/analytics'
import { loadPhone } from '@/lib/catalog'
import type { CardPhone } from '@/lib/catalogRow'
import { useRegion } from '@/lib/regionStore'
import { localStoreSearch, storeFor } from '@/lib/stores'
import type { BuyOfferInfo, PhoneOffer } from '@/lib/types'

export interface StoreTarget { url: string; host: string; search?: boolean }

const hostOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return 'the store' }
}

/** The visitor's own store first, then amazon.com, then any other store we have. */
function fromOffers(offers: PhoneOffer[], region: string): StoreTarget | null {
  const stores = amazonStoreOffers(offers, null)
  const own = storeFor(region)
  const hit = stores.find(s => s.region === own) ?? stores.find(s => s.region === 'US') ?? stores[0]
  return hit?.offer.url ? { url: hit.offer.url, host: hit.host } : null
}

function fromBuy(buy: BuyOfferInfo, region: string): StoreTarget {
  const url = (buy.stores[storeFor(region)] ?? buy).url
  return { url, host: hostOf(url) }
}

function StoreButton({ phone, target, location, className }: { phone: CardPhone; target: StoreTarget; location: string; className: string }) {
  return (
    <a
      href={target.url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={className}
      onClick={() => analytics.affiliateClick({ phone_id: phone.id, phone_name: phone.display_name, retailer: target.host, price: phone.price_usd ?? undefined, location })}
    >
      {target.search ? 'Find' : 'Check price'} on {target.host}
    </a>
  )
}

interface Props {
  phone: CardPhone
  location: string
  offers?: PhoneOffer[]
  buy?: BuyOfferInfo
  className?: string
}

/** The store button for a phone whose store links are already on the page. Renders nothing without a link. */
export default function BuyButton({ phone, offers, buy, location, className = 'v3-btn' }: Props) {
  const { region } = useRegion()
  const found = buy ? fromBuy(buy, region) : fromOffers(offers ?? [], region)
  if (!found) return null
  const search = localStoreSearch(region, phone.display_name)
  return <StoreButton phone={phone} target={search ? { ...search, search: true } : found} location={location} className={className} />
}

/** The same button for a phone picked in the browser: its store links are read once the choice settles. */
export function LiveBuyButton({ phone, location }: { phone: CardPhone; location: string }) {
  const [loaded, setLoaded] = useState<{ id: number; offers: PhoneOffer[] } | null>(null)
  useEffect(() => {
    let stale = false
    const timer = setTimeout(() => {
      loadPhone(phone.full_slug).then(d => { if (!stale) setLoaded({ id: phone.id, offers: d.phone.offers?.offers ?? [] }) }).catch(() => {})
    }, 300)
    return () => { stale = true; clearTimeout(timer) }
  }, [phone.id, phone.full_slug])
  return loaded?.id === phone.id ? <BuyButton phone={phone} offers={loaded.offers} location={location} /> : null
}
