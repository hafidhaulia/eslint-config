// @path src/lib/payouts/send-payout.ts
// @why return await inside try is required so the catch block sees the rejection.
declare const bank: {
  transfer: (accountId: string, amountCents: number) => Promise<{ reference: string }>
}

export class PayoutError extends Error {}

export async function sendPayout(accountId: string, amountCents: number) {
  try {
    return await bank.transfer(accountId, amountCents)
  }
  catch (error) {
    throw new PayoutError('Payout failed', { cause: error })
  }
}

export function previewPayout(accountId: string): Promise<{ reference: string }> {
  return bank.transfer(accountId, 0)
}
