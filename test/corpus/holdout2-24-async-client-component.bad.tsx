// @path src/components/billing/plan-card.tsx
// @why Client components cannot be async: React starts the request again on every render.
'use client'

type Plan = { id: string, name: string, priceCents: number, features: string[] }

type PlanCardProps = {
  accountId: string
  onUpgrade: (planId: string) => void
}

declare function fetchPlan(accountId: string): Promise<Plan>

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export async function PlanCard({ accountId, onUpgrade }: PlanCardProps) { // BAD
  const plan = await fetchPlan(accountId)

  return (
    <article>
      <h3>{plan.name}</h3>
      <p>{currency.format(plan.priceCents / 100)}</p>
      <ul>
        {plan.features.map(feature => <li key={feature}>{feature}</li>)}
      </ul>
      <button
        type="button"
        onClick={() => {
          onUpgrade(plan.id)
        }}
      >
        Upgrade
      </button>
    </article>
  )
}
