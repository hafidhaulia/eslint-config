// @path src/app/checkout/actions.ts
// @why redirect throws internally, so the surrounding catch swallows it and returns an error instead.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function createOrder(cartId: string): Promise<{ id: string }>

const schema = z.object({ cartId: z.uuid() })

export async function placeOrder(_previous: { error: string } | null, formData: FormData) {
  const parsed = schema.safeParse({ cartId: formData.get('cartId') })
  if (!parsed.success) {
    return { error: 'Invalid cart' }
  }

  try {
    const order = await createOrder(parsed.data.cartId)
    redirect(`/orders/${order.id}`) // BAD
  }
  catch (error) {
    console.error('order creation failed', error)
    return { error: 'Could not place the order' }
  }
}
