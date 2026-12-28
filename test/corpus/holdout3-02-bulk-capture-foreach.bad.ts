// @path src/lib/payments/bulk-capture.ts
// @why An async forEach callback means the function returns before any capture finishes.
interface Authorization {
  id: string
  amountCents: number
}

declare const gateway: {
  capture: (authorizationId: string, amountCents: number) => Promise<void>
}

declare const db: {
  authorization: {
    findPending: (merchantId: string) => Promise<Authorization[]>
    markCaptured: (id: string) => Promise<void>
  }
}

export async function captureAll(merchantId: string): Promise<{ captured: number }> {
  const pending = await db.authorization.findPending(merchantId)
  let captured = 0

  pending.forEach(async (auth) => { // BAD
    await gateway.capture(auth.id, auth.amountCents)
    await db.authorization.markCaptured(auth.id)
    captured += 1
  })

  return { captured }
}
