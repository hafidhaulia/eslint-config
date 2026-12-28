// @path src/components/feed/activity-feed.tsx
// @why An infinite query with a button, where every fetched page is flattened for display.
'use client'

import { useInfiniteQuery } from '@tanstack/react-query'

type Activity = { id: string, summary: string }
type ActivityPage = { items: Activity[], nextCursor: string | null }

declare function fetchActivity(params: { teamId: string, cursor: string | null }): Promise<ActivityPage>

export function ActivityFeed({ teamId }: { teamId: string }) {
  const { data, status, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['activity', teamId],
    queryFn: ({ pageParam }) => fetchActivity({ teamId, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  })

  if (status === 'pending') {
    return <p>Loading activity…</p>
  }

  if (status === 'error') {
    return <p role="alert">Could not load the activity.</p>
  }

  const activities = data.pages.flatMap(page => page.items)

  return (
    <section>
      <ul>
        {activities.map(activity => <li key={activity.id}>{activity.summary}</li>)}
      </ul>
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetchingNextPage}
          onClick={() => {
            void fetchNextPage()
          }}
        >
          {isFetchingNextPage ? 'Loading…' : 'Load more'}
        </button>
      )}
    </section>
  )
}
