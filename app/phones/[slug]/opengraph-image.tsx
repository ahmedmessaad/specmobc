import { shareCard } from '@/lib/og/Card'
import { getPhonePage } from '@/lib/phone-page'
import { formatUsd } from '@/lib/price'
import { phoneParams } from '@/lib/static-params'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Phone specs, price and score on Specmob'
export const generateStaticParams = phoneParams

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return shareCard(async () => {
    const phone = (await getPhonePage(slug))?.phone
    if (!phone) return null
    const facts = [phone.overall_score != null && `Scores ${phone.overall_score.toFixed(1)} out of 10`, phone.price_usd != null && `about ${formatUsd(phone.price_usd)}`].filter(Boolean)
    return { title: phone.display_name, line: facts.join(', ') || 'Specs, photos and stores', phones: [phone] }
  })
}
