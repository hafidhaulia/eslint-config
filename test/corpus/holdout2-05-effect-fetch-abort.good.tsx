// @path src/components/search/city-search.tsx
// @why The cleanup marks old requests as stale, so a slow response cannot replace a newer one.
'use client'

import { useEffect, useState } from 'react'

type City = { id: string, name: string }

declare function searchCities(query: string, signal: AbortSignal): Promise<City[]>

export function CitySearch({ query }: { query: string }) {
  const [cities, setCities] = useState<City[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const results = await searchCities(query, controller.signal)
        if (!controller.signal.aborted) {
          setCities(results)
          setFailed(false)
        }
      }
      catch {
        if (!controller.signal.aborted) {
          setFailed(true)
        }
      }
    }

    void load()

    return () => {
      controller.abort()
    }
  }, [query])

  if (failed) {
    return <p role="alert">Search is not available.</p>
  }

  return (
    <ul>
      {cities.map(city => <li key={city.id}>{city.name}</li>)}
    </ul>
  )
}
