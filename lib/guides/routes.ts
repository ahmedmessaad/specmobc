/** Guide URLs. Move these into ROUTES in lib/config.ts if you prefer. */
export const GUIDE_ROUTES = {
  index: '/guides',
  article: (slug: string) => `/guides/${slug}`,
} as const
