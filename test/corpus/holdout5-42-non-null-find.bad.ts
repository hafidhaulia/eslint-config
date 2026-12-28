// @path src/lib/subscriptions/price-for-plan.ts
// @why The non-null assertion hides that find can return undefined for an unknown plan.
export type Plan = {
  id: string
  monthlyCents: number
}

const plans: Plan[] = [
  { id: 'starter', monthlyCents: 900 },
  { id: 'team', monthlyCents: 4900 },
  { id: 'business', monthlyCents: 19900 },
]

export function priceForPlan(planId: string, seats: number): number {
  const plan = plans.find((item) => item.id === planId)! // BAD

  return plan.monthlyCents * Math.max(seats, 1)
}

export function planIds() {
  return plans.map((plan) => plan.id)
}
