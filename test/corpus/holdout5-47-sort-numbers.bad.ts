// @path src/lib/analytics/percentile.ts
// @why sort without a comparator orders numbers as strings, giving a wrong percentile.
export type Sample = {
  route: string
  durationMs: number
}

export function p95(samples: Sample[], route: string): number | null {
  const durations = samples
    .filter((sample) => sample.route === route)
    .map((sample) => sample.durationMs)

  if (durations.length === 0) {
    return null
  }

  durations.sort() // BAD

  const index = Math.ceil(durations.length * 0.95) - 1

  return durations[index] ?? null
}
