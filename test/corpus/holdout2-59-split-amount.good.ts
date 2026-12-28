// @path src/lib/money/split-amount.ts
// @why All sums use whole cents, and ?? keeps an explicit share of zero.
type Participant = { id: string, weight?: number }
type Share = { participantId: string, amountCents: number }

const DEFAULT_WEIGHT = 1

/**
 * Splits an amount by weight. Leftover cents go to the first participants with a weight.
 */
export function splitAmount(totalCents: number, participants: readonly Participant[]): Share[] {
  const weights = participants.map(participant => participant.weight ?? DEFAULT_WEIGHT)
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0)

  if (!Number.isSafeInteger(totalCents) || totalCents < 0) {
    throw new RangeError('The total must be a whole number of cents')
  }
  if (totalWeight <= 0) {
    throw new RangeError('At least one participant needs a weight above zero')
  }

  const shares = participants.map((participant, index) => ({
    participantId: participant.id,
    weight: weights[index] ?? 0,
    amountCents: Math.floor((totalCents * (weights[index] ?? 0)) / totalWeight),
  }))
  let leftover = totalCents - shares.reduce((sum, share) => sum + share.amountCents, 0)

  return shares.map(({ participantId, weight, amountCents }) => {
    if (leftover > 0 && weight > 0) {
      leftover -= 1
      return { participantId, amountCents: amountCents + 1 }
    }
    return { participantId, amountCents }
  })
}
