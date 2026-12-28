// @path src/server/support/close-ticket.ts
// @why The audit write is a floating promise, so a failure is unhandled and the response does not wait for it.
export type Ticket = {
  id: string
  status: 'open' | 'closed'
}

export type TicketStore = {
  get: (id: string) => Promise<Ticket | null>
  save: (ticket: Ticket) => Promise<void>
}

export type AuditLog = {
  record: (event: string, ticketId: string) => Promise<void>
}

export async function closeTicket(
  store: TicketStore,
  audit: AuditLog,
  id: string,
) {
  const ticket = await store.get(id)
  if (!ticket) {
    throw new Error(`Ticket ${id} not found`)
  }

  await store.save({ ...ticket, status: 'closed' })
  audit.record('ticket.closed', ticket.id) // BAD

  return ticket.id
}
