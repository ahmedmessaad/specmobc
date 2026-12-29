'use client'

import { Fragment } from 'react'
import { isRealOffer, variantLabel } from '@/lib/phone'
import { analytics } from '@/lib/analytics'
import { STORES } from '@/lib/stores'
import type { PhoneOffer } from '@/lib/types'

function hostOf(url: string | null): string {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : ''
  } catch {
    return ''
  }
}

/**
 * One link per Amazon store. The selected storage size is preferred; when a store only has
 * another size, that offer is used and its size is shown. `offers` keeps the API order, so
 * the first match is the best one for the viewer.
 */
export function amazonStoreOffers(offers: PhoneOffer[], variantId: number | null) {
  const real = offers.filter(isRealOffer)
  return STORES.flatMap(store => {
    const inStore = real.filter(o => hostOf(o.url) === store.host)
    const offer = inStore.find(o => o.variant_id === variantId) ?? inStore[0]
    return offer ? [{ ...store, offer, otherSize: variantId != null && offer.variant_id !== variantId }] : []
  })
}

export type StoreOffer = ReturnType<typeof amazonStoreOffers>[number]

/** The stores that are not on the main button, always visible. */
export default function StoreLinks({ stores, phone }: { stores: StoreOffer[]; phone: { id: number; display_name: string } }) {
  if (!stores.length) return null
  return (
    <p className="pg-stores">
      Also on{' '}
      {stores.map(({ region, host, offer, otherSize }, i) => (
        <Fragment key={region}>
          {i > 0 && ', '}
          <a
            href={offer.url ?? '#'}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() => analytics.affiliateClick({
              phone_id: phone.id,
              phone_name: phone.display_name,
              retailer: offer.retailer_name,
              price: offer.usd ?? undefined,
              location: 'detail_stores',
            })}
          >
            {host}{otherSize && ` (${variantLabel(offer)})`}
          </a>
        </Fragment>
      ))}
    </p>
  )
}
