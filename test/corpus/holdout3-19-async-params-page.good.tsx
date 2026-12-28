// @path src/app/payments/[id]/page.tsx
// @why params is awaited as Next.js 16 requires and notFound handles the missing case.
import { notFound } from 'next/navigation'

interface Payment {
  id: string
  amountCents: number
  currency: string
}

declare function findPayment(id: string): Promise<Payment | null>

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payment = await findPayment(id)

  if (payment === null) {
    notFound()
  }

  return (
    <main>
      <h1>Payment {payment.id}</h1>
      <p>
        {payment.currency} {(payment.amountCents / 100).toFixed(2)}
      </p>
    </main>
  )
}
