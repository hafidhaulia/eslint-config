// @path src/lib/invoices/get-overdue-invoices.ts
// @why A database outage looks the same as "no overdue invoices", so nobody is billed or alerted.
type Invoice = { id: string, accountId: string, dueAt: Date, amountCents: number }

declare const db: {
  invoice: {
    findMany: (args: {
      where: { accountId: string, paidAt: null, dueAt: { lt: Date } }
      orderBy: { dueAt: 'asc' | 'desc' }
    }) => Promise<Invoice[]>
  }
}

export async function getOverdueInvoices(accountId: string, now: Date): Promise<Invoice[]> {
  try {
    return await db.invoice.findMany({
      where: { accountId, paidAt: null, dueAt: { lt: now } },
      orderBy: { dueAt: 'asc' },
    })
  }
  catch { // BAD
    return []
  }
}

export async function getOverdueTotal(accountId: string, now: Date): Promise<number> {
  const invoices = await getOverdueInvoices(accountId, now)
  return invoices.reduce((sum, invoice) => sum + invoice.amountCents, 0)
}
