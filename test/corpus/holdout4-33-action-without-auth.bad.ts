// @path src/app/admin/coupons/actions.ts
// @why A Server Action is a public endpoint, and this one deletes data without a check of the user.
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

declare const db: {
  coupon: {
    delete(args: { where: { id: string } }): Promise<{ id: string }>
  }
}

const deleteCouponSchema = z.object({
  id: z.uuid(),
})

export interface DeleteCouponState {
  error?: string
  deletedId?: string
}

export async function deleteCoupon(_previous: DeleteCouponState, formData: FormData): Promise<DeleteCouponState> { // BAD
  const parsed = deleteCouponSchema.safeParse({ id: formData.get('id') })
  if (!parsed.success) {
    return { error: 'The coupon id is not valid' }
  }

  const coupon = await db.coupon.delete({ where: { id: parsed.data.id } })
  revalidatePath('/admin/coupons')
  return { deletedId: coupon.id }
}
