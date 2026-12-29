import type { PhoneDetail } from '@/lib/types'
import GuideCards from '@/app/components/guide/GuideCards'

function guideSlugs(phone: PhoneDetail): string[] {
  const slugs: string[] = []
  if (phone.is_foldable) slugs.push('are-foldable-phones-worth-it')
  if ((phone.fast_charging_w ?? 0) >= 45) slugs.push('fast-charging-explained')
  if ((phone.refresh_rate_hz ?? 0) >= 90) slugs.push('oled-lcd-and-refresh-rate-explained')
  if (phone.main_camera_mp) slugs.push('choose-a-phone-camera-by-what-you-shoot')
  slugs.push('how-to-read-a-phone-spec-sheet', 'how-long-will-a-phone-last', 'how-much-should-you-spend-on-a-phone')
  return slugs
}

export default function PhoneGuides({ phone }: { phone: PhoneDetail }) {
  return <GuideCards title="Before you buy" slugs={guideSlugs(phone)} />
}
