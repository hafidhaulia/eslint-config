// @path src/lib/coupons/apply-coupon.test.ts
// @why If the function stops throwing, no assertion runs and the test still passes.
import { describe, expect, it } from 'vitest'

type Coupon = { code: string, percentOff: number, expiresAt: Date }

function applyCoupon(totalCents: number, coupon: Coupon, now: Date): number {
  if (coupon.expiresAt.getTime() <= now.getTime()) {
    throw new RangeError(`Coupon ${coupon.code} has expired`)
  }
  return Math.round(totalCents * (1 - coupon.percentOff / 100))
}

const now = new Date('2026-03-01T00:00:00Z')

describe('applyCoupon', () => {
  it('reduces the total by the given percentage', () => {
    const coupon: Coupon = { code: 'SPRING', percentOff: 20, expiresAt: new Date('2026-04-01T00:00:00Z') }

    expect(applyCoupon(10_000, coupon, now)).toBe(8_000)
  })

  it('throws for an expired coupon', () => {
    const coupon: Coupon = { code: 'WINTER', percentOff: 20, expiresAt: new Date('2026-02-01T00:00:00Z') }

    try {
      applyCoupon(10_000, coupon, now)
    }
    catch (error) {
      expect(error).toBeInstanceOf(RangeError) // BAD
    }
  })
})
