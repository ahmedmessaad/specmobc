'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import Footer from '@/app/components/Footer'
import Navbar from '@/app/components/Navbar'
import { analytics } from '@/lib/analytics'
import { api } from '@/lib/api'
import { isLikelyBot } from '@/lib/bot'
import { useCompare } from '@/lib/compareStore'
import { MAX_COMPARE, ROUTES } from '@/lib/config'
import { trackPageView } from '@/lib/events'
import { variantLabel } from '@/lib/phone'
import type { FaqItem } from '@/lib/phoneCopy'
import { buildFit, scoreWord } from '@/lib/phoneFit'
import { approxPrice, formatLocal, formatUsd } from '@/lib/price'
import { useRegion } from '@/lib/regionStore'
import { shareUrl } from '@/lib/share'
import { localStoreSearch, storeFor } from '@/lib/stores'
import { tintsFor } from '@/lib/tints'
import type { ComparePair, Phone, PhoneDetail, PhoneOffer } from '@/lib/types'
import PhoneGallery, { galleryUrls } from './PhoneGallery'
import { PhotoTile, Questions, Rivals, Scores, ShouldYouBuy, SpecSheet, WhereNext, longDate } from './PhoneSections'
import { formatStorage, sortedSpecGroups, type FullSpecs } from './PhoneSpecs'
import StoreLinks, { amazonStoreOffers } from './StoreLinks'
import { PHONE_CSS } from './phoneStyles'

interface Props {
  phone: PhoneDetail
  similar: Phone[]
  compareWith: ComparePair[]
  fullSpecs: FullSpecs
  faq: FaqItem[]
  guides: ReactNode
  /** The later model in the same line, when we have it. */
  newer: { display_name: string; path: string } | null
}

export default function PhoneDetailClient({ phone, similar, compareWith, fullSpecs, faq, guides, newer }: Props) {
  const { region, rates } = useRegion()
  const compare = useCompare()

  const [offers, setOffers] = useState<PhoneOffer[]>(phone.offers?.offers ?? [])
  const [variantId, setVariantId] = useState<number | null>((phone.variants.find(v => v.is_default) ?? phone.variants[0])?.id ?? null)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [shared, setShared] = useState<'copied' | 'failed' | null>(null)
  const [passed, setPassed] = useState(false)
  const cta = useRef<HTMLDivElement>(null)

  // On a phone the store button follows the reader once the main one has scrolled away.
  useEffect(() => {
    if (!cta.current) return
    const watch = new IntersectionObserver(([e]) => setPassed(!e.isIntersecting && e.boundingClientRect.top < 0))
    watch.observe(cta.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (isLikelyBot()) return
    let cancelled = false
    api.phones.offers(phone.id, region).then(res => { if (!cancelled) setOffers(res.offers) }).catch(() => {})
    return () => { cancelled = true }
  }, [phone.id, region])

  useEffect(() => {
    analytics.phoneView({ id: phone.id, brand: phone.brand, display_name: phone.display_name, price_usd: phone.price_usd })
    trackPageView('phone', phone.path, phone.id, region)
  }, [phone.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const tint = tintsFor([phone.id])[0]
  const photos = useMemo(() => galleryUrls(phone), [phone])
  const fit = useMemo(() => buildFit(phone, fullSpecs), [phone, fullSpecs])
  const groups = useMemo(() => sortedSpecGroups(fullSpecs), [fullSpecs])
  const { rivals, pairs } = useMemo(() => {
    const known = new Map(similar.map(p => [p.id, p]))
    const found = compareWith.flatMap(pair => {
      const other = pair.phones.length === 2 ? pair.phones.find(p => p.id !== phone.id) : undefined
      const card = other && known.get(other.id)
      return card ? [{ pair, card }] : []
    }).slice(0, 2)
    return { rivals: found.map(f => f.card), pairs: found.map(f => f.pair) }
  }, [compareWith, similar, phone.id])

  // ── store and price ──────────────────────────────────────────────────────
  const variant = phone.variants.find(v => v.id === variantId) ?? null
  const stores = amazonStoreOffers(offers, variantId)
  const own = storeFor(region)
  const search = localStoreSearch(region, phone.display_name)
  const main = search ? null : stores.find(s => s.region === own) ?? stores.find(s => s.region === 'US') ?? stores[0] ?? null
  const buy = search ?? (main && { host: main.host, url: main.offer.url ?? '#' })

  const ownPrice = main && main.region === own && !main.otherSize && main.offer.price_checked_at ? main.offer.local ?? null : null
  // The saved price belongs to the smallest size. Another size shows its own price or none.
  const usd = variant?.price_usd ?? (!variant || variant.is_default ? phone.price_usd : null)
  const isReference = variant?.price_usd == null && phone.price_basis === 'placeholder'
  const checkedAt = ownPrice ? main?.offer.price_checked_at : isReference ? null : phone.price_updated_at
  const local = ownPrice ? approxPrice(ownPrice.amount, region, rates, ownPrice.currency) : approxPrice(usd, region, rates)
  const price = local ?? formatLocal(ownPrice) ?? (usd != null ? formatUsd(usd) : 'See store')
  const priceNote = [
    !ownPrice && usd == null ? 'No price saved for this size' : isReference && !ownPrice ? 'Reference price' : checkedAt ? `Checked ${longDate(checkedAt)}` : null,
  ].filter(Boolean).join(' · ')

  const buyLink = (className: string, label: ReactNode, location: string) => buy && (
    <a
      href={buy.url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={className}
      onClick={() => analytics.affiliateClick({
        phone_id: phone.id, phone_name: phone.display_name, retailer: main?.offer.retailer_name ?? buy.host, price: main?.offer.usd ?? undefined, location,
      })}
    >
      {label}
    </a>
  )

  // ── compare and share ────────────────────────────────────────────────────
  const inCompare = compare.phones.some(p => p.id === phone.id)
  const compareFull = !inCompare && compare.phones.length >= MAX_COMPARE
  const share = async () => {
    const result = await shareUrl({ title: phone.display_name })
    if (result === 'copied' || (result === 'failed' && !navigator.share)) setShared(result)
  }

  const lead = phone.insights.summary?.trim() || phone.analysis?.reasoning?.trim()
  const score = phone.overall_score
  // The written reasons come first; the ones worked out from the specs are the fallback.
  const written = (phone.insights.buy_if?.length ?? 0) + (phone.insights.skip_if?.length ?? 0) > 0
  const plain = (items: string[] | undefined) => (items ?? []).map(text => ({ lead: '', text }))
  const yes = written ? plain(phone.insights.buy_if) : fit.yes
  const no = written ? plain(phone.insights.skip_if) : fit.no
  const hasFit = yes.length + no.length > 0

  return (
    <div className="v3 pg">
      <Navbar />
      <main>
        <div className="v3-wrap">
          <div className="v3-crumb">
            <nav aria-label="Breadcrumb">
              <ol>
                <li><Link href={ROUTES.home}>Home</Link></li>
                <li><Link href={phone.brand_path}>{phone.brand}</Link></li>
                <li aria-current="page">{phone.name}</li>
              </ol>
            </nav>
            <button type="button" onClick={share} aria-live="polite">{shared === 'copied' ? 'Link copied' : shared ? 'Copy it from the address bar' : 'Share'}</button>
          </div>

          <div className="pg-top">
            <div className="pg-buy">
              <div className="pg-title">
                <div>
                  <h1 className="v3-h1">{phone.display_name}</h1>
                  {score != null && <p className="pg-score"><span className="v3-score">{score.toFixed(1)}</span>{scoreWord(score)}, out of 10</p>}
                </div>
                {phone.main_image_url && (
                  <button type="button" className="pg-mini v3-only-m" onClick={() => setGalleryOpen(true)} aria-label={`Open photos of the ${phone.display_name}`}>
                    <PhotoTile phone={phone} color={tint.tile} first />
                    <em>{photos.length > 1 ? `${photos.length} photos` : 'Photo'}</em>
                  </button>
                )}
              </div>

              {lead && <p className="v3-lead">{lead}</p>}
              {newer && <p className="pg-newer">There is a newer model: <Link href={newer.path} prefetch={false}>{newer.display_name}</Link></p>}

              <div className="pg-price">
                <p><b>{price}</b>{priceNote && <span className="v3-small">{priceNote}</span>}</p>
                {phone.variants.length > 1 && (
                  <div className="pg-sizes" role="group" aria-label="Storage">
                    {phone.variants.map(v => (
                      <button key={v.id} type="button" className="v3-chip" aria-pressed={v.id === variantId} onClick={() => setVariantId(v.id)}>
                        {phone.variants.some(o => o.id !== v.id && o.storage_gb === v.storage_gb) ? variantLabel(v) : formatStorage(v.storage_gb) || variantLabel(v)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!buy && <p className="pg-nolink">We have no store link for this phone yet.</p>}
              <div ref={cta} className={`pg-cta${buy ? '' : ' is-single'}`}>
                {buyLink('v3-btn', search ? `Find on ${search.host}` : <>Check price<span className="v3-only-d">on {main?.host}</span></>, 'detail_primary')}
                <button type="button" className="v3-btn is-line" aria-pressed={inCompare} disabled={compareFull} onClick={() => (inCompare ? compare.remove(phone.id) : compare.add(phone))}>{inCompare ? 'Added to compare' : 'Add to compare'}</button>
              </div>
              {compareFull && <p className="v3-small">You already have {MAX_COMPARE} phones to compare. <Link href={ROUTES.comparePair(...compare.phones.map(p => p.full_slug))}>See them</Link></p>}

              <div className="pg-fine">
                {main && <p className="v3-only-m">Opens {main.host}{main.otherSize ? `, ${variantLabel(main.offer)}` : ''}</p>}
                {main?.otherSize && <p className="v3-only-d">The {main.host} link is for {variantLabel(main.offer)}.</p>}
                <StoreLinks stores={stores.filter(s => s !== main)} phone={phone} />
                {(buy || stores.length > 0) && <p>As an Amazon Associate I earn from qualifying purchases.</p>}
              </div>
            </div>

            <PhoneGallery name={phone.display_name} photos={photos} color={tint.tile} open={galleryOpen} onOpen={setGalleryOpen} />
          </div>

          <nav className="pg-jump" aria-label="On this page">
            {hasFit && <a href="#why">Why buy it</a>}
            {groups.length > 0 && <a href="#specs">Specs</a>}
            {rivals.length > 0 && <a href="#versus">Compare</a>}
            {faq.length >= 3 && <a href="#ask">Questions</a>}
          </nav>
        </div>

        <ShouldYouBuy name={phone.name} yes={yes} no={no} pale={tint.pale} written={written} />
        <Scores phone={phone} tint={tint} />
        <SpecSheet name={phone.display_name} groups={groups} />
        <Rivals phone={phone} rivals={rivals} pairs={pairs} />
        <Questions name={phone.name} items={faq} updatedAt={phone.updated_at} />
        <WhereNext phone={phone} similar={similar} />
        {guides}
      </main>

      <Footer />
      {buy && passed && (
        <div className="pg-bar">
          <p><b>{phone.display_name}</b><span>{price}</span></p>
          {buyLink('v3-btn', search ? 'Find' : 'Check price', 'detail_bar')}
        </div>
      )}
      <style>{PHONE_CSS}</style>
    </div>
  )
}
