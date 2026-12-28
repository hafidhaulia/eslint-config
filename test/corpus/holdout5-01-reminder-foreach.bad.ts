// @path src/jobs/send-invoice-reminders.ts
// @why An async callback in forEach is never awaited, so the job reports success before any email is sent.
type Invoice = { id: string; email: string; dueAt: Date }

type Mailer = {
  send: (to: string, subject: string) => Promise<void>
}

type Repo = {
  findOverdue: (now: Date) => Promise<Invoice[]>
  markReminded: (id: string) => Promise<void>
}

export async function sendInvoiceReminders(repo: Repo, mailer: Mailer) {
  const invoices = await repo.findOverdue(new Date())

  invoices.forEach(async (invoice) => { // BAD
    await mailer.send(invoice.email, `Invoice ${invoice.id} is overdue`)
    await repo.markReminded(invoice.id)
  })

  return { reminded: invoices.length }
}
