// @path src/lib/payouts/send-payout.ts
// @why Returning the promise without await lets a rejection skip the catch block.
interface PayoutResult {
  reference: string
}

declare const bank: {
  transfer: (accountId: string, amountCents: number) => Promise<PayoutResult>
}

declare const logger: {
  error: (message: string, context: Record<string, unknown>) => void
}

export class PayoutError extends Error {}

export async function sendPayout(accountId: string, amountCents: number): Promise<PayoutResult> {
  if (amountCents <= 0) {
    throw new PayoutError('Amount must be positive')
  }

  try {
    return bank.transfer(accountId, amountCents) // BAD
  }
  catch (error) {
    logger.error('payout failed', { accountId, amountCents, error })
    throw new PayoutError('Payout failed', { cause: error })
  }
}
