// @path src/jobs/find-renewals.ts
// @why Date objects are compared by reference, so no subscription ever matches today.
export type Subscription = {
  id: string
  renewsOn: Date
}

function startOfUtcDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  )
}

export function findRenewals(
  subscriptions: Subscription[],
  now: Date,
): Subscription[] {
  const today = startOfUtcDay(now)

  return subscriptions.filter(
    (subscription) => startOfUtcDay(subscription.renewsOn) === today, // BAD
  )
}
