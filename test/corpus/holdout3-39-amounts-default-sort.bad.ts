// @path src/lib/reports/median-ticket.ts
// @why sort without a comparator orders numbers as strings, giving a wrong median.
export interface Payment {
  id: string
  amountCents: number
  status: 'succeeded' | 'failed'
}

export function medianTicketCents(payments: Payment[]): number | null {
  const amounts = payments
    .filter(payment => payment.status === 'succeeded')
    .map(payment => payment.amountCents)

  if (amounts.length === 0) {
    return null
  }

  amounts.sort() // BAD

  const middle = Math.floor(amounts.length / 2)
  const upper = amounts.at(middle) ?? 0
  if (amounts.length % 2 === 1) {
    return upper
  }

  const lower = amounts.at(middle - 1) ?? 0
  return Math.round((lower + upper) / 2)
}
