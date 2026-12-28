// @path src/components/feed.tsx
// @why An infinite query with a ref callback that returns its own cleanup, a React 19 feature.
'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { z } from 'zod'

const feedPageSchema = z.object({
  items: z.array(z.object({ id: z.string(), title: z.string() })),
  nextCursor: z.string().nullable(),
})

async function fetchFeed({ pageParam, signal }: { pageParam: string | null, signal: AbortSignal }) {
  const params = new URLSearchParams(pageParam ? { cursor: pageParam } : {})
  const response = await fetch(`/api/feed?${params}`, { signal })
  if (!response.ok) {
    throw new Error('Could not load the feed')
  }
  return feedPageSchema.parse(await response.json())
}

export function Feed() {
  const { data, fetchNextPage, hasNextPage, isError, isFetchingNextPage } = useInfiniteQuery({
    getNextPageParam: lastPage => lastPage.nextCursor,
    initialPageParam: null as string | null,
    queryFn: fetchFeed,
    queryKey: ['feed'],
  })

  const sentinelRef = useCallback((node: HTMLDivElement) => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
        void fetchNextPage()
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return (
    <section aria-busy={isFetchingNextPage}>
      {data?.pages.flatMap(page => page.items).map(item => <article key={item.id}>{item.title}</article>)}
      {isError ? <p role="alert">Could not load the feed</p> : <div ref={sentinelRef} />}
    </section>
  )
}
