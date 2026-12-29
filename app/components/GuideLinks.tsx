
import GuideCards from '@/app/components/guide/GuideCards'

const BY_CATEGORY: Record<string, string[]> = {
  'camera-phones': ['choose-a-phone-camera-by-what-you-shoot', 'how-to-read-a-phone-spec-sheet'],
  'battery-life-phones': ['how-long-will-a-phone-last', 'fast-charging-explained'],
  'fast-charging-phones': ['fast-charging-explained', 'how-long-will-a-phone-last'],
  'gaming-phones': ['how-much-ram-does-a-phone-need', 'oled-lcd-and-refresh-rate-explained'],
  'foldable-phones': ['are-foldable-phones-worth-it', 'how-long-will-a-phone-last'],
  'phones-under-300': ['how-much-should-you-spend-on-a-phone', 'how-to-spot-a-real-phone-deal'],
  'phones-under-500': ['how-much-should-you-spend-on-a-phone', 'how-to-spot-a-real-phone-deal'],
  'phones-under-700': ['how-much-should-you-spend-on-a-phone', 'last-years-flagship-or-this-years-phone'],
}
const FALLBACK = ['how-to-read-a-phone-spec-sheet', 'how-long-will-a-phone-last']

export default function GuideLinks({ category }: { category: string }) {
  return <GuideCards title="Read before you decide" slugs={BY_CATEGORY[category] ?? FALLBACK} />
}
