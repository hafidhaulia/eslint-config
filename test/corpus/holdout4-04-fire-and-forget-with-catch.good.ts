// @path src/server/analytics/tracker.ts
// @why The send is not awaited on purpose and its rejection is handled. Looks like a floating promise.
interface AnalyticsEvent {
  name: string
  userId: string
  properties: Record<string, string | number | boolean>
}

interface Transport {
  send(events: AnalyticsEvent[]): Promise<void>
}

export class Tracker {
  #buffer: AnalyticsEvent[] = []

  constructor(
    private readonly transport: Transport,
    private readonly onError: (error: unknown) => void,
    private readonly batchSize = 20,
  ) {}

  track(event: AnalyticsEvent): void {
    this.#buffer.push(event)
    if (this.#buffer.length >= this.batchSize) {
      this.flush().catch(this.onError)
    }
  }

  async flush(): Promise<void> {
    if (this.#buffer.length === 0) {
      return
    }
    const batch = this.#buffer
    this.#buffer = []
    await this.transport.send(batch)
  }
}
