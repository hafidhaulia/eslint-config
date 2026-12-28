// @path src/lib/analytics/routes.ts
// @why Default sort is correct for strings and numbers use a comparator.
export type Sample = { route: string; durationMs: number }

export function routeNames(samples: Sample[]): string[] {
  const names = [...new Set(samples.map((sample) => sample.route))]
  return names.sort()
}

export function byRoute(samples: Sample[]): Sample[] {
  return [...samples].sort((a, b) => a.route.localeCompare(b.route))
}

export function slowest(samples: Sample[], limit: number): number[] {
  return samples
    .map((sample) => sample.durationMs)
    .sort((a, b) => b - a)
    .slice(0, limit)
}

export function countSlow(samples: Sample[], thresholdMs: number) {
  return samples.filter((sample) => sample.durationMs > thresholdMs).length
}
