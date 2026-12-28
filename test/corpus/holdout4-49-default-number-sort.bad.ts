// @path src/lib/reports/latency-summary.ts
// @why sort without a compare function orders numbers as text, so 1000 comes before 200 and the percentiles are wrong.
export interface LatencySummary {
  count: number
  median: number
  p95: number
  max: number
}

function percentile(sorted: readonly number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))
  return sorted[index] ?? 0
}

export function summarizeLatencies(durationsMs: readonly number[]): LatencySummary {
  if (durationsMs.length === 0) {
    return { count: 0, median: 0, p95: 0, max: 0 }
  }

  const sorted = [...durationsMs].sort() // BAD

  return {
    count: sorted.length,
    median: percentile(sorted, 0.5),
    p95: percentile(sorted, 0.95),
    max: percentile(sorted, 1),
  }
}
