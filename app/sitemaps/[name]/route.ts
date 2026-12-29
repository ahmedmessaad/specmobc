import { notFound, serve } from '@/lib/sitemap-xml'
import { SITEMAPS } from '@/lib/sitemaps'

export const dynamic = 'force-static'

export const generateStaticParams = () => Object.keys(SITEMAPS).map(name => ({ name }))

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const build = SITEMAPS[(await params).name]
  return build ? serve(build) : notFound()
}
