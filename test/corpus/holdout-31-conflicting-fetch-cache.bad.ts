// @path src/lib/rates/get-exchange-rates.ts
// @why no-store and revalidate contradict each other, so Next.js ignores both and the intended caching is lost.
import { z } from 'zod'

const ratesSchema = z.record(z.string(), z.number())

export async function getExchangeRates(): Promise<Record<string, number>> {
  const response = await fetch('https://rates.example.com/latest', {
    cache: 'no-store',
    next: { revalidate: 3600 }, // BAD
  })
  if (!response.ok) {
    throw new Error(`Exchange rate request failed with ${response.status}`)
  }

  return ratesSchema.parse(await response.json())
}
