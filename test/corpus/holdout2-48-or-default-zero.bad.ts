// @path src/lib/pricing/calculate-fee.ts
// @why An agreed fee of 0 percent counts as missing, so free accounts pay the default fee.
type MerchantSettings = {
  merchantId: string
  feePercent?: number
  minimumFeeCents?: number
}

type FeeBreakdown = { feeCents: number, netCents: number }

const DEFAULT_FEE_PERCENT = 2.9

export function calculateFee(amountCents: number, settings: MerchantSettings): FeeBreakdown {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new RangeError(`Invalid amount: ${amountCents}`)
  }

  const feePercent = settings.feePercent || DEFAULT_FEE_PERCENT // BAD
  const minimumFeeCents = settings.minimumFeeCents ?? 0
  const feeCents = Math.max(minimumFeeCents, Math.round(amountCents * feePercent / 100))

  return { feeCents, netCents: amountCents - feeCents }
}
