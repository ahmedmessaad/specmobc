import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

// Redirects and response headers live in public/_redirects, public/_headers and worker/index.ts.
export default function config(phase: string): NextConfig {
  return {
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
    images: { unoptimized: true },
    eslint: { ignoreDuringBuilds: true },
    // Build-time API calls hit the free API's rate limit at the default of 8.
    experimental: { staticGenerationMaxConcurrency: 3 },
    // Must outlast the retry backoff in lib/api.ts.
    staticPageGenerationTimeout: 180,
  }
}
