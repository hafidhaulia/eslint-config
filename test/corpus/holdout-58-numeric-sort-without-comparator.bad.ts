// @path src/lib/prices/lowest-prices.ts
// @why sort without a comparator orders numbers as text, so 10 comes before 9 and the wrong prices are returned.
export function lowestPrices(prices: readonly number[], count: number): number[] {
  const sorted = [...prices].sort() // BAD

  return sorted.slice(0, count)
}
