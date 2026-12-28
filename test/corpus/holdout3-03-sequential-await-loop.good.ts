// @path src/lib/payouts/run-batch.ts
// @why Awaiting inside for-of is intentional to send payouts one at a time.
interface Payout {
  id: string
  accountId: string
  amountCents: number
}

declare const bank: {
  transfer: (accountId: string, amountCents: number, key: string) => Promise<void>
}

declare const db: {
  markSent: (payoutId: string) => Promise<void>
}

export async function runBatch(payouts: Payout[]): Promise<number> {
  let sent = 0

  // The bank allows one in-flight transfer per merchant.
  for (const payout of payouts) {
    await bank.transfer(payout.accountId, payout.amountCents, payout.id)
    await db.markSent(payout.id)
    sent += 1
  }

  return sent
}
