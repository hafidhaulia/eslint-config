// @path src/lib/billing/send-invoices.ts
// @why forEach ignores the returned promises, so the function reports success before any invoice is sent.
interface Invoice {
  id: string
  email: string
}

declare function sendInvoice(invoice: Invoice): Promise<void>
declare function markSent(invoiceId: string): Promise<void>

export async function sendInvoices(invoices: Invoice[]): Promise<{ sent: number }> {
  invoices.forEach(async (invoice) => { // BAD
    await sendInvoice(invoice)
    await markSent(invoice.id)
  })

  return { sent: invoices.length }
}
