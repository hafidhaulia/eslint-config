// @path src/lib/invoices/apply-late-fee.ts
// @why An assignment is used instead of a comparison, so every invoice gets the late fee.
export type Invoice = {
  id: string
  isOverdue: boolean
  totalCents: number
}

const LATE_FEE_CENTS = 1500

export function applyLateFees(invoices: Invoice[]): Invoice[] {
  return invoices.map((invoice) => {
    let overdue = invoice.isOverdue

    if ((overdue = true)) { // BAD
      return { ...invoice, totalCents: invoice.totalCents + LATE_FEE_CENTS }
    }

    return invoice
  })
}
