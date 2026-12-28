// @path src/jobs/find-renewals.ts
// @why Dates are compared by their timestamps and copied before mutation.
export type Subscription = { id: string; renewsOn: Date }

function startOfUtcDay(date: Date) {
  const day = new Date(date)
  day.setUTCHours(0, 0, 0, 0)
  return day
}

export function findRenewals(
  subscriptions: Subscription[],
  now: Date,
): Subscription[] {
  const today = startOfUtcDay(now).getTime()

  return subscriptions.filter(
    (subscription) => startOfUtcDay(subscription.renewsOn).getTime() === today,
  )
}
