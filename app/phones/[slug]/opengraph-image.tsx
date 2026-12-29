// app/phones/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'
import { phoneParams } from '@/lib/static-params'
import { getPhonePage } from '@/lib/phone-page'
import {
  OG_SIZE, COLORS, TIER_COLORS, TIER_LABELS,
  loadOgFonts, toPositive, stripBrand,
  fetchImageDataUri, homepageOgFallback, Wordmark,
} from '@/lib/og/shared'
import { PhoneOg, PHONE_CARD_IMAGE_BOX } from '@/lib/og/PhoneOg'

export const size = OG_SIZE

export const contentType = 'image/png'

export const generateStaticParams = phoneParams

export const alt = 'Phone specs and price on Specmob'

/** Fields this card reads. Numerics can arrive as numbers or "799.00" strings. */
type OgPhone = {
  brand: string
  name: string
  main_image_url?: string | null
  price_usd?: number | string | null
  price_from_usd?: number | string | null
  overall_score?: number | string | null
  tier?: string | null
  release_year?: number | string | null
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  try {
    const [phone, fonts] = await Promise.all([getPhonePage(slug).then(data => (data?.phone ?? null) as unknown as OgPhone | null), loadOgFonts()])

    /* Phone wasn't found: just the wordmark on the paper background. */
    if (!phone) {
      return new ImageResponse(
        (
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: COLORS.bg,
            }}
          >
            <Wordmark size={96} />
          </div>
        ),
        { ...size, fonts }
      )
    }

    const image = await fetchImageDataUri(
      phone.main_image_url,
      Math.min(1200, Math.round(PHONE_CARD_IMAGE_BOX.height * 1.6))
    )

    // Live "from" price (cheapest offer) wins over the catalog price.
    const fromPrice = toPositive(phone.price_from_usd)
    const price = fromPrice ?? toPositive(phone.price_usd)

    const score = toPositive(phone.overall_score)

    return new ImageResponse(
      (
        <PhoneOg
          brand={phone.brand}
          model={stripBrand(phone.name, phone.brand)}
          tierText={phone.tier ? TIER_LABELS[phone.tier] ?? '' : ''}
          tierColor={phone.tier ? TIER_COLORS[phone.tier] ?? COLORS.inkMuted : COLORS.inkMuted}
          year={toPositive(phone.release_year)}
          priceLabel={fromPrice ? 'From' : 'Price'}
          priceText={price != null ? `$${Math.round(price).toLocaleString('en-US')}` : ''}
          scoreText={score != null ? score.toFixed(1) : ''}
          image={image}
        />
      ),
      { ...size, fonts }
    )
  } catch (err) {
    console.error('OG image failed for model route:', err)

    return homepageOgFallback()
  }
}
