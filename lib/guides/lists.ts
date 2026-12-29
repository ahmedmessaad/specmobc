/** The top 10 list each guide leads to. */
const LIST_OF: Record<string, { slug: string; label: string }> = {
  'are-foldable-phones-worth-it': { slug: 'foldable-phones', label: 'Best foldable phones' },
  'buying-a-refurbished-phone': { slug: 'phones-under-300', label: 'Best phones under $300' },
  'choose-a-phone-camera-by-what-you-shoot': { slug: 'camera-phones', label: 'Best camera phones' },
  'china-version-vs-global-version': { slug: 'phones-under-500', label: 'Best phones under $500' },
  'fast-charging-explained': { slug: 'fast-charging-phones', label: 'Fastest charging phones' },
  'how-long-will-a-phone-last': { slug: 'battery-life-phones', label: 'Best battery life phones' },
  'how-much-ram-does-a-phone-need': { slug: 'gaming-phones', label: 'Best gaming phones' },
  'how-much-should-you-spend-on-a-phone': { slug: 'phones-under-500', label: 'Best phones under $500' },
  'how-to-spot-a-real-phone-deal': { slug: 'phones-under-300', label: 'Best phones under $300' },
  'last-years-flagship-or-this-years-phone': { slug: 'phones-under-700', label: 'Best phones under $700' },
}

export const listOf = (guide: string) => LIST_OF[guide] ?? { slug: 'camera-phones', label: 'Best camera phones' }
