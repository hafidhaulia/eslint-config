// @path src/lib/payments/bulk-capture.ts
// @why An async map inside Promise.allSettled is awaited and failures are reported.
interface Authorization {
  id: string
  amountCents: number
}

declare const gateway: {
  capture: (authorizationId: string, amountCents: number) => Promise<void>
}

export interface BulkResult {
  captured: string[]
  failed: string[]
}

export async function captureAll(pending: Authorization[]): Promise<BulkResult> {
  const results = await Promise.allSettled(
    pending.map(async (auth) => {
      try {
        await gateway.capture(auth.id, auth.amountCents)
        return { id: auth.id, ok: true }
      }
      catch (error) {
        console.error('capture failed', auth.id, error)
        return { id: auth.id, ok: false }
      }
    }),
  )

  const result: BulkResult = { captured: [], failed: [] }
  for (const outcome of results) {
    if (outcome.status === 'fulfilled') {
      const bucket = outcome.value.ok ? result.captured : result.failed
      bucket.push(outcome.value.id)
    }
  }
  return result
}
