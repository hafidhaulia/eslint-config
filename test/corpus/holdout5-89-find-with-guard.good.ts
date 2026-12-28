// @path src/lib/subscriptions/price-for-plan.ts
// @why The undefined result of find is handled, and a Record lookup over a union is total.
export type PlanId = 'starter' | 'team' | 'business'

const monthlyCents: Record<PlanId, number> = {
  starter: 900,
  team: 4900,
  business: 19900,
}

const addOns = [{ id: 'sso', monthlyCents: 2000 }]

export function priceForPlan(planId: PlanId, addOnId?: string): number {
  const base = monthlyCents[planId]
  if (addOnId === undefined) return base

  const addOn = addOns.find((item) => item.id === addOnId)
  if (!addOn) {
    throw new Error(`Unknown add-on ${addOnId}`)
  }

  return base + addOn.monthlyCents
}
