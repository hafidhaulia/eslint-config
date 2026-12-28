// @path src/jobs/queue-worker.ts
// @why The timer callback voids a method that handles all of its own errors.
export type Job = { id: string; run: () => Promise<void> }

export type Queue = {
  take: () => Promise<Job | undefined>
}

export class QueueWorker {
  private timer: ReturnType<typeof setInterval> | undefined
  private readonly queue: Queue

  constructor(queue: Queue) {
    this.queue = queue
  }

  start(intervalMs: number) {
    this.timer ??= setInterval(() => void this.tick(), intervalMs)
  }

  stop() {
    clearInterval(this.timer)
    this.timer = undefined
  }

  private async tick() {
    try {
      const job = await this.queue.take()
      await job?.run()
    } catch (error) {
      console.error('Job failed', error)
    }
  }
}
