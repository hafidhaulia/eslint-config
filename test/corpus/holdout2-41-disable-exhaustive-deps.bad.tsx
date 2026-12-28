// @path src/components/analytics/date-range-chart.tsx
// @why The disabled lint rule hides that the chart does not reload when the date range changes.
'use client'

import { useEffect, useState } from 'react'

type Point = { date: string, total: number }
type DateRangeChartProps = { from: string, to: string }

declare function loadPoints(from: string, to: string, signal: AbortSignal): Promise<Point[]>

export function DateRangeChart({ from, to }: DateRangeChartProps) {
  const [points, setPoints] = useState<Point[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    loadPoints(from, to, controller.signal)
      .then(setPoints)
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailed(true)
        }
      })

    return () => {
      controller.abort()
    }
    // BAD-NEXT
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (failed) {
    return <p role="alert">Could not load the chart.</p>
  }

  return (
    <ul>
      {points.map(point => <li key={point.date}>{`${point.date}: ${point.total}`}</li>)}
    </ul>
  )
}
