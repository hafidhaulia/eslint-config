// @path src/server/shop/shipping-quote.ts
// @why || also replaces 0, so a customer with free shipping pays the default fee.
export interface ShippingRule {
  country: string
  feeCents?: number
  freeAboveCents?: number
}

export interface ShippingQuote {
  country: string
  feeCents: number
}

const DEFAULT_FEE_CENTS = 795

export function quoteShipping(
  rules: ReadonlyMap<string, ShippingRule>,
  country: string,
  subtotalCents: number,
): ShippingQuote {
  const rule = rules.get(country)

  if (rule?.freeAboveCents !== undefined && subtotalCents >= rule.freeAboveCents) {
    return { country, feeCents: 0 }
  }

  return {
    country,
    feeCents: rule?.feeCents || DEFAULT_FEE_CENTS, // BAD
  }
}
