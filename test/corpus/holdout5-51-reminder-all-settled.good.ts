// @path src/jobs/send-invoice-reminders.ts
// @why Async map is collected with Promise.allSettled and failures are reported.
type Invoice = { id: string; email: string }

type Mailer = {
  send: (to: string, subject: string) => Promise<void>
}

type Repo = {
  findOverdue: (now: Date) => Promise<Invoice[]>
  markReminded: (id: string) => Promise<void>
}

export async function sendInvoiceReminders(repo: Repo, mailer: Mailer) {
  const invoices = await repo.findOverdue(new Date())

  const results = await Promise.allSettled(
    invoices.map(async (invoice) => {
      await mailer.send(invoice.email, `Invoice ${invoice.id} is overdue`)
      await repo.markReminded(invoice.id)
    }),
  )

  const failures = results.filter((result) => result.status === 'rejected')
  if (failures.length > 0) {
    throw new AggregateError(
      failures.map((failure): unknown => failure.reason),
      `${failures.length} reminders failed`,
    )
  }

  return { reminded: invoices.length }
}
