// @path src/lib/api/exchange-rates.ts
// @why The double cast hides that the response shape is not known, so a changed API gives NaN prices without an error.
export interface ExchangeRates {
  base: string
  date: string
  rates: Record<string, number>
}

export class ExchangeRateClient {
  readonly #baseUrl: string

  constructor(baseUrl: string) {
    this.#baseUrl = baseUrl
  }

  async latest(base: string): Promise<ExchangeRates> {
    const url = new URL('/v1/latest', this.#baseUrl)
    url.searchParams.set('base', base)

    const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) {
      throw new Error(`Exchange rate request failed with status ${response.status}`)
    }

    return (await response.json()) as unknown as ExchangeRates // BAD
  }

  async convertCents(amountCents: number, from: string, to: string): Promise<number> {
    const { rates } = await this.latest(from)
    const rate = rates[to]
    if (rate === undefined) {
      throw new Error(`No exchange rate from ${from} to ${to}`)
    }
    return Math.round(amountCents * rate)
  }
}
