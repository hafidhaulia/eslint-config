// @path src/app/checkout/actions.ts
// @why redirect is called after the try block, so its internal throw is not caught.
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUserId(): Promise<string>
declare function createOrder(userId: string, cartId: string): Promise<{ id: string }>

const schema = z.object({ cartId: z.uuid() })

export async function placeOrder(_previous: { error: string } | null, formData: FormData) {
  const userId = await requireUserId()
  const parsed = schema.safeParse({ cartId: formData.get('cartId') })
  if (!parsed.success) {
    return { error: 'Invalid cart' }
  }

  let orderId: string
  try {
    const order = await createOrder(userId, parsed.data.cartId)
    orderId = order.id
  }
  catch (error) {
    console.error('order creation failed', error)
    return { error: 'Could not place the order' }
  }

  revalidatePath('/orders')
  redirect(`/orders/${orderId}`)
}
