// @path src/lib/cache/stale-while-revalidate.ts
// @why The refresh runs in the background on purpose, and its error is logged.
type CacheEntry<T> = { value: T, storedAt: number }

declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

export class StaleCache<T> {
  private readonly entries = new Map<string, CacheEntry<T>>()

  constructor(
    private readonly load: (key: string) => Promise<T>,
    private readonly maxAgeMs: number,
  ) {}

  async get(key: string): Promise<T> {
    const entry = this.entries.get(key)
    if (!entry) {
      return this.refresh(key)
    }

    if (Date.now() - entry.storedAt > this.maxAgeMs) {
      this.refresh(key).catch((error: unknown) => {
        logger.error('Background refresh failed', { key, error })
      })
    }

    return entry.value
  }

  private async refresh(key: string): Promise<T> {
    const value = await this.load(key)
    this.entries.set(key, { value, storedAt: Date.now() })
    return value
  }
}
