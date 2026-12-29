// Shared by the app and the Cloudflare Worker, so it must stay free of process.env and aliases.
export const MAX_COMPARE = 3
export const PAIR_SEPARATOR = '-vs-'

/** Next passes "+" through as "%2B". Without decoding, the API call double-encodes it and 404s. */
export function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
