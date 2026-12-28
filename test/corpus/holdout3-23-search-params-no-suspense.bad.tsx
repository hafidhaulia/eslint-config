// @path src/app/checkout/success/page.tsx
// @why useSearchParams in a page without a Suspense boundary fails the production build.
'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams() // BAD
  const orderId = searchParams.get('order')

  return (
    <main>
      <h1>Thank you</h1>
      {orderId === null
        ? <p>We could not find your order.</p>
        : <p>Order {orderId} is confirmed.</p>}
      <Link href="/">Back to the shop</Link>
    </main>
  )
}
