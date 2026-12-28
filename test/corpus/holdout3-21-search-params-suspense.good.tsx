// @path src/app/checkout/success/page.tsx
// @why The component using useSearchParams is wrapped in Suspense.
'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function Confirmation() {
  const orderId = useSearchParams().get('order')

  return orderId === null
    ? <p>We could not find your order.</p>
    : <p>Order {orderId} is confirmed.</p>
}

export default function CheckoutSuccessPage() {
  return (
    <main>
      <h1>Thank you</h1>
      <Suspense fallback={<p>Loading your order</p>}>
        <Confirmation />
      </Suspense>
      <Link href="/">Back to the shop</Link>
    </main>
  )
}
