// @path src/lib/subscriptions/renew-subscription.ts
// @why The comment hides a real error: the plan can be null, and then the renewal crashes.
type Plan = { id: string, priceCents: number, intervalDays: number }
type Subscription = { id: string, planId: string, renewsAt: Date }

declare const db: {
  plan: { findUnique: (args: { where: { id: string } }) => Promise<Plan | null> }
  subscription: {
    update: (args: { where: { id: string }, data: { renewsAt: Date } }) => Promise<Subscription>
  }
}
declare function chargeSubscription(subscriptionId: string, amountCents: number): Promise<void>

const DAY_IN_MS = 24 * 60 * 60 * 1_000

export async function renewSubscription(subscription: Subscription): Promise<Subscription> {
  const plan = await db.plan.findUnique({ where: { id: subscription.planId } })

  // BAD-NEXT
  // @ts-ignore
  const { priceCents, intervalDays } = plan

  await chargeSubscription(subscription.id, priceCents)

  return db.subscription.update({
    where: { id: subscription.id },
    data: { renewsAt: new Date(subscription.renewsAt.getTime() + intervalDays * DAY_IN_MS) },
  })
}
