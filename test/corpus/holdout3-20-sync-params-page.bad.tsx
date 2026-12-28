// @path src/app/payments/[id]/page.tsx
// @why In Next.js 16 params is a promise, so reading params.id directly yields undefined.
import { notFound } from 'next/navigation'

interface Payment {
  id: string
  amountCents: number
  currency: string
}

declare function findPayment(id: string): Promise<Payment | null>

interface PageProps {
  params: { id: string } // BAD
}

export default async function PaymentPage({ params }: PageProps) {
  const payment = await findPayment(params.id)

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
