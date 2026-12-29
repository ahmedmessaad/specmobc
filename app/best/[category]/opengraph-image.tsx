import { getCategory } from '@/lib/api'
import { categoryHeading } from '@/lib/categoryCopy'
import { shareCard } from '@/lib/og/Card'
import { categoryParams } from '@/lib/static-params'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Top phones on Specmob'
export const generateStaticParams = categoryParams

export default async function Image({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  return shareCard(async () => {
    const data = await getCategory(category)
    if (!data) return null
    return { title: categoryHeading(data, new Date().getFullYear()), line: 'With prices and store links', phones: data.phones }
  })
}
