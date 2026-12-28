// @path src/lib/metrics/median.ts
// @why The sort has a numeric comparator and works on a copy, so the input does not change.
type Measurement = { label: string, value: number }

export type Statistics = { count: number, median: number, min: number, max: number }

export function getMedian(values: readonly number[]): number {
  if (values.length === 0) {
    throw new RangeError('Cannot compute the median of an empty list')
  }

  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const upper = sorted[middle] ?? 0

  if (sorted.length % 2 === 1) {
    return upper
  }

  const lower = sorted[middle - 1] ?? upper
  return (lower + upper) / 2
}

export function summarize(measurements: readonly Measurement[]): Statistics | null {
  if (measurements.length === 0) {
    return null
  }

  const values = measurements.map(measurement => measurement.value)

  return {
    count: values.length,
    median: getMedian(values),
    min: Math.min(...values),
    max: Math.max(...values),
  }
}
