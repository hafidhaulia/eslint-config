// @path src/lib/rates/get-exchange-rate.ts
// @why The await inside try is needed, because it lets the catch block handle the rejection.
import { z } from 'zod'

const rateSchema = z.object({ base: z.string(), quote: z.string(), rate: z.number().positive() })

export type ExchangeRate = z.infer<typeof rateSchema>

export class ExchangeRateError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ExchangeRateError'
  }
}

async function fetchRate(base: string, quote: string): Promise<ExchangeRate> {
  const url = new URL('https://rates.example.com/v1/latest')
  url.searchParams.set('base', base)
  url.searchParams.set('quote', quote)

  const response = await fetch(url, { signal: AbortSignal.timeout(5_000) })
  if (!response.ok) {
    throw new Error(`Unexpected status ${response.status}`)
  }

  return rateSchema.parse(await response.json())
}

export async function getExchangeRate(base: string, quote: string): Promise<ExchangeRate> {
  try {
    return await fetchRate(base, quote)
  }
  catch (error) {
    throw new ExchangeRateError(`Could not load the ${base}/${quote} rate`, { cause: error })
  }
}
