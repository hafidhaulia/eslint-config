// @path src/lib/money/split-amount.ts
// @why The code uses whole cents and gives the rest to the first shares, so no cent is lost. Looks like float money.
export interface Share {
  participantId: string
  amountCents: number
}

export function parseAmountToCents(input: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(input.trim())
  if (!match) {
    throw new RangeError(`"${input}" is not a valid amount`)
  }
  const [, whole = '0', fraction = ''] = match
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export function splitAmount(totalCents: number, participantIds: readonly string[]): Share[] {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) {
    throw new RangeError('The total must be a whole number of cents')
  }
  if (participantIds.length === 0) {
    throw new RangeError('A bill needs at least one participant')
  }

  const base = Math.floor(totalCents / participantIds.length)
  const rest = totalCents % participantIds.length

  return participantIds.map((participantId, index) => ({
    participantId,
    amountCents: index < rest ? base + 1 : base,
  }))
}

export function formatCents(cents: number, currency: string, locale = 'en'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}
