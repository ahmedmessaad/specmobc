import { Suspense } from 'react'
import type { Metadata } from 'next'
import SearchResults from '@/app/components/search/SearchResults'
import Page from '@/app/components/shared/Page'
import { noindexMetadata } from '@/lib/seo'

// One static page. The browser finds the phones, from the file saved with the site.
export const metadata: Metadata = noindexMetadata('/search', 'Search phones')

export default function SearchPage() {
  return <Page><Suspense fallback={null}><SearchResults /></Suspense></Page>
}
