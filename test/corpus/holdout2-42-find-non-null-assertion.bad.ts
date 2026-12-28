// @path src/lib/pricing/get-shipping-quote.ts
// @why find returns undefined for an unknown region, and the assertion turns that into a crash.
type ShippingRate = { region: string, baseCents: number, perKgCents: number }
type Quote = { region: string, totalCents: number }

declare const db: {
  shippingRate: { findMany: (args: { where: { active: boolean } }) => Promise<ShippingRate[]> }
}

const FREE_SHIPPING_THRESHOLD_CENTS = 10_000

export async function getShippingQuote(
  region: string,
  weightKg: number,
  subtotalCents: number,
): Promise<Quote> {
  const rates = await db.shippingRate.findMany({ where: { active: true } })
  const rate = rates.find(candidate => candidate.region === region)! // BAD

  if (subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) {
    return { region: rate.region, totalCents: 0 }
  }

  return {
    region: rate.region,
    totalCents: rate.baseCents + Math.ceil(weightKg) * rate.perKgCents,
  }
}
