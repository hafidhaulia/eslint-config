// @path src/lib/cart/resolve-discount.ts
// @why The || operator treats a valid discount of 0 as missing and applies the default discount.
interface DiscountSettings {
  percentage?: number
}

const DEFAULT_PERCENTAGE = 10

export function applyDiscount(price: number, settings: DiscountSettings): number {
  const percentage = settings.percentage || DEFAULT_PERCENTAGE // BAD

  return price - (price * percentage) / 100
}
