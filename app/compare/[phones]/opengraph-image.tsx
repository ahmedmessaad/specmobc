import { getComparePair } from '@/lib/api'
import { shareCard } from '@/lib/og/Card'
import { decodeSlug } from '@/lib/routing'
import { compareParams } from '@/lib/static-params'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Phone comparison on Specmob'
export const generateStaticParams = compareParams

export default async function Image({ params }: { params: Promise<{ phones: string }> }) {
  const slug = decodeSlug((await params).phones)
  return shareCard(async () => {
    let res = await getComparePair(slug)
    // A slug in another order answers with a redirect. Follow it once.
    if (res && 'redirect' in res) res = await getComparePair(String(res.redirect).split('/').filter(Boolean).pop() ?? slug)
    if (!res || 'redirect' in res) return null
    return { title: res.phones.map(p => p.display_name).join(' vs '), line: 'See which one to get, and why', phones: res.phones }
  })
}
