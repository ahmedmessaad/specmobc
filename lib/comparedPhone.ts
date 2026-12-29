import type { ComparedPhone } from './catalog'
import { getPhonePage } from './phone-page'

/** Leaves out the gallery and old fields the compare page does not show. */
export async function comparedPhone(slug: string): Promise<ComparedPhone | null> {
  const data = await getPhonePage(slug)
  return data && { phone: { ...data.phone, images: [], features: [] }, specs: data.full_specifications }
}
