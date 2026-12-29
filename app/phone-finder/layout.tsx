import type { Metadata } from 'next'
import { ROUTES } from '@/lib/config'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Phone Finder: Best Phones for Your Budget',
  description:
    'Find a phone by budget and by what matters to you: camera, battery, gaming, size or value. Get a ranked top 5 with the trade-offs and store links.',
  path: ROUTES.pick,
})

export default function PickLayout({ children }: { children: React.ReactNode }) {
  return children
}
