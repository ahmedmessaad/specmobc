import { comparedPhone } from '@/lib/comparedPhone'
import { phoneParams } from '@/lib/static-params'

export const dynamic = 'force-static'

export const generateStaticParams = () => phoneParams().map(({ slug }) => ({ file: `${slug}.json` }))

/** One phone's facts for the compare page, so adding a phone never waits for the API. */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const data = await comparedPhone((await params).file.replace(/\.json$/, ''))
  return data ? Response.json(data) : new Response('Not found', { status: 404 })
}
