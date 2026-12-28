// @path src/lib/rates/get-rate.ts
// @why The catch block ignores only a best-effort cache read, logs it and falls through to the source.
declare const cache: {
  get: (key: string) => Promise<number | null>
  set: (key: string, value: number, ttlSeconds: number) => Promise<void>
}

declare const fxProvider: {
  latest: (from: string, to: string) => Promise<number>
}

export async function getRate(from: string, to: string): Promise<number> {
  const key = `fx:${from}:${to}`

  try {
    const cached = await cache.get(key)
    if (cached !== null) {
      return cached
    }
  }
  catch (error) {
    console.warn('fx cache read failed', error)
  }

  const rate = await fxProvider.latest(from, to)

  try {
    await cache.set(key, rate, 60)
  }
  catch (error) {
    console.warn('fx cache write failed', error)
  }

  return rate
}
