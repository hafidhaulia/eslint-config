// @path src/components/project-list.tsx
// @why Defines query options once, passes the abort signal and narrows on the query status.
'use client'

import { queryOptions, useQuery } from '@tanstack/react-query'
import { z } from 'zod'

const projectsSchema = z.array(z.object({ id: z.string(), name: z.string() }))

export function projectsOptions(teamId: string) {
  return queryOptions({
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/teams/${encodeURIComponent(teamId)}/projects`, { signal })
      if (!response.ok) {
        throw new Error(`Failed to load projects: ${response.status}`)
      }
      return projectsSchema.parse(await response.json())
    },
    queryKey: ['teams', teamId, 'projects'],
    staleTime: 60 * 1000,
  })
}

export function ProjectList({ teamId }: { teamId: string }) {
  const { data, error, isPending, refetch } = useQuery(projectsOptions(teamId))

  if (isPending) {
    return <p>Loading…</p>
  }

  if (error) {
    return (
      <div role="alert">
        <p>{error.message}</p>
        <button type="button" onClick={() => refetch()}>Try again</button>
      </div>
    )
  }

  return (
    <ul>
      {data.map(project => <li key={project.id}>{project.name}</li>)}
    </ul>
  )
}
