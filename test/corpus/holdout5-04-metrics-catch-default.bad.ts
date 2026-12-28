// @path src/lib/analytics/fetch-revenue.ts
// @why The catch turns an outage into zero revenue, which the dashboard shows as real data.
export type Revenue = {
  total: number
  currency: string
}

async function requestRevenue(month: string): Promise<Revenue> {
  const response = await fetch(
    `https://metrics.internal.example.com/revenue?month=${encodeURIComponent(month)}`,
    { cache: 'no-store' },
  )

  if (!response.ok) {
    throw new Error(`Revenue request failed with ${response.status}`)
  }

  return (await response.json()) as Revenue
}

export function fetchRevenue(month: string): Promise<Revenue> {
  return requestRevenue(month).catch(() => ({ total: 0, currency: 'USD' })) // BAD
}
