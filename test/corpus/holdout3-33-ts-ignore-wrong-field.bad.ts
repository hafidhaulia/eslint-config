// @path src/lib/reports/daily-total.ts
// @why ts-ignore hides a wrong property name, so the total becomes NaN.
export interface Settlement {
  id: string
  grossCents: number
  feeCents: number
}

export interface DailyReport {
  count: number
  netCents: number
}

export function buildDailyReport(settlements: Settlement[]): DailyReport {
  let netCents = 0

  for (const settlement of settlements) {
    // BAD-NEXT
    // @ts-ignore
    netCents += settlement.grossCents - settlement.fee
  }

  return {
    count: settlements.length,
    netCents,
  }
}
