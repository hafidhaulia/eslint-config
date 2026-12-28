// @path src/lib/jobs/start-outbox-worker.ts
// @why The timer drops the promise, so one failed poll is an unhandled rejection that can stop the Node process.
interface OutboxMessage {
  id: string
  payload: string
}

declare function takePending(limit: number): Promise<OutboxMessage[]>
declare function publish(messages: OutboxMessage[]): Promise<void>

export function startOutboxWorker(): () => void {
  const timer = setInterval(async () => { // BAD
    const messages = await takePending(50)
    await publish(messages)
  }, 5_000)

  return () => {
    clearInterval(timer)
  }
}
