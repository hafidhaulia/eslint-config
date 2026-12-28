// @path src/lib/metrics/latency-percentiles.ts
// @why sort without a comparator compares numbers as text, so 1000 comes before 90 and p95 is wrong.
type RequestSample = { route: string, durationMs: number, status: number }
type LatencySummary = { p50: number, p95: number, max: number }

function percentile(sorted: number[], fraction: number): number {
  const index = Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))
  return sorted[index] ?? 0
}

export function summarizeLatency(samples: RequestSample[]): LatencySummary {
  const durations = samples
    .filter(sample => sample.status < 500)
    .map(sample => sample.durationMs)
    .sort() // BAD

  return {
    p50: percentile(durations, 0.5),
    p95: percentile(durations, 0.95),
    max: durations.at(-1) ?? 0,
  }
}
