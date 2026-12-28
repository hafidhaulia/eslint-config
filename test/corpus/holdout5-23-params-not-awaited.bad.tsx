// @path src/app/invoices/[id]/page.tsx
// @why In Next 16 params is a promise, so typing and reading it as an object yields undefined.
import { notFound } from 'next/navigation'

type Invoice = { id: string; total: number }

type Props = {
  params: { id: string } // BAD
}

async function getInvoice(id: string): Promise<Invoice | null> {
  const res = await fetch(`https://api.example.com/invoices/${id}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Failed to load invoice')
  return (await res.json()) as Invoice
}

export default async function InvoicePage({ params }: Props) {
  const invoice = await getInvoice(params.id)
  if (!invoice) notFound()

  return (
    <main>
      <h1>Invoice {invoice.id}</h1>
      <p>{invoice.total}</p>
    </main>
  )
}
