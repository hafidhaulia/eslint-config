// @path src/app/orders/actions.ts
// @why redirect works by throwing, so the catch block swallows it and the user sees an error after a successful order.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUser(): Promise<{ id: string }>
declare function createOrder(input: { productId: string, userId: string }): Promise<{ id: string }>

const orderSchema = z.object({ productId: z.uuid() })

export async function placeOrder(_state: { error: string }, formData: FormData): Promise<{ error: string }> {
  const user = await requireUser()
  const parsed = orderSchema.safeParse({ productId: formData.get('productId') })
  if (!parsed.success) {
    return { error: 'Choose a product' }
  }

  try {
    const order = await createOrder({ productId: parsed.data.productId, userId: user.id })
    redirect(`/orders/${order.id}`) // BAD
  } catch (error) {
    console.error('Order creation failed', error)
    return { error: 'Could not place the order' }
  }
}
