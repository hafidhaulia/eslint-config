// @path src/components/projects/project-list.tsx
// @why The query key holds every value that the query function uses.
'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { z } from 'zod'

const projectsSchema = z.object({
  projects: z.array(z.object({ id: z.string(), name: z.string() })),
  hasMore: z.boolean(),
})

async function fetchProjects(page: number, signal: AbortSignal) {
  const response = await fetch(`/api/projects?page=${page}`, { signal })
  if (!response.ok) {
    throw new Error(`Could not load projects: ${response.status}`)
  }
  return projectsSchema.parse(await response.json())
}

export function ProjectList() {
  const [page, setPage] = useState(1)
  const { data, isPending, isError, isPlaceholderData } = useQuery({
    queryKey: ['projects', page],
    queryFn: ({ signal }) => fetchProjects(page, signal),
    placeholderData: keepPreviousData,
  })

  if (isPending) {
    return <p>Loading projects…</p>
  }

  if (isError) {
    return <p role="alert">Could not load the projects.</p>
  }

  return (
    <section>
      <ul>
        {data.projects.map(project => <li key={project.id}>{project.name}</li>)}
      </ul>
      <button
        type="button"
        disabled={isPlaceholderData || !data.hasMore}
        onClick={() => {
          setPage(current => current + 1)
        }}
      >
        Next page
      </button>
    </section>
  )
}
