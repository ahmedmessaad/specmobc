import { cache } from 'react'
import { APIError, api } from './api'
import { decodeSlug } from './routing'
import type { PhonePageData } from './types'

/** Takes raw route params. Metadata, page and social card share one request per phone. */
export const getPhonePage = cache(async (slug: string): Promise<PhonePageData | null> => {
  try {
    return await api.phones.page(decodeSlug(slug))
  } catch (err) {
    if (err instanceof APIError && err.isNotFound) return null
    throw err
  }
})
