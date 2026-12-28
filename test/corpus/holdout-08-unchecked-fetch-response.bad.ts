// @path src/lib/subscriptions/cancel-subscription.ts
// @why fetch resolves on 4xx and 5xx, so a rejected cancellation is reported to the user as done.
export interface CancelResult {
  message: string
}

export async function cancelSubscription(subscriptionId: string): Promise<CancelResult> {
  const url = `https://billing.example.com/subscriptions/${encodeURIComponent(subscriptionId)}`
  await fetch(url, { method: 'DELETE' }) // BAD

  return { message: 'Your subscription is cancelled' }
}
