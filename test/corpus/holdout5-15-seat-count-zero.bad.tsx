// @path src/components/seat-summary.tsx
// @why A numeric condition with && renders a stray 0 when there are no extra seats.
type Plan = {
  name: string
  includedSeats: number
  extraSeats: number
  renewalLabel: string
}

export function SeatSummary({ plan }: { plan: Plan }) {
  return (
    <section>
      <h3>{plan.name}</h3>
      <p>{plan.includedSeats} seats included</p>
      {plan.extraSeats && <p>{plan.extraSeats} extra seats billed monthly</p>} {/* BAD */}
      <footer>
        <small>Renews {plan.renewalLabel}</small>
      </footer>
    </section>
  )
}
