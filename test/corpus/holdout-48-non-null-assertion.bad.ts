// @path src/lib/plans/get-plan-price.ts
// @why find can return undefined, and the assertion hides that an unknown plan id crashes the request.
interface Plan {
  id: string
  monthlyPrice: number
}

export function getPlanPrice(plans: readonly Plan[], planId: string): number {
  const plan = plans.find(candidate => candidate.id === planId)! // BAD

  return plan.monthlyPrice
}
