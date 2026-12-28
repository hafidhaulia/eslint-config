// @path src/app/search/page.tsx
// @why useSearchParams in a page with no Suspense boundary above it makes the production build fail.
'use client'

import { useSearchParams } from 'next/navigation'

export default function SearchPage() {
  const searchParams = useSearchParams() // BAD
  const query = searchParams.get('q') ?? ''

  return (
    <main>
      <h1>Search</h1>
      <p>{query === '' ? 'Type a search term' : `Results for ${query}`}</p>
    </main>
  )
}
