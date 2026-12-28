// @path src/lib/payments/charge.ts
// @why The original gateway error is dropped, so nobody can see why the charge failed.
interface ChargeResult {
  chargeId: string
}

declare const gateway: {
  charge: (input: { amount: number, customerId: string }) => Promise<ChargeResult>
}

export async function chargeCustomer(customerId: string, amount: number): Promise<ChargeResult> {
  try {
    return await gateway.charge({ amount, customerId })
  } catch (error) {
    throw new Error('Failed to charge customer') // BAD
  }
}
