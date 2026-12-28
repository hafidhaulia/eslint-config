// @path src/components/usage-chart.tsx
// @why The effect reads accountId but never reruns when it changes.
'use client'

import { useEffect, useState } from 'react'

type Point = { day: string; requests: number }

export function UsageChart({ accountId }: { accountId: string }) {
  const [points, setPoints] = useState<Point[]>([])

  useEffect(() => {
    const controller = new AbortController()

    fetch(`/api/usage/${accountId}`, { signal: controller.signal })
      .then((res) => res.json() as Promise<Point[]>)
      .then(setPoints)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.error(error)
      })

    return () => controller.abort()
  }, []) // BAD

  return (
    <ul>
      {points.map((point) => (
        <li key={point.day}>
          {point.day}: {point.requests}
        </li>
      ))}
    </ul>
  )
}
