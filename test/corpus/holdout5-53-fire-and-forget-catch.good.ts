// @path src/server/support/open-ticket.ts
// @why The analytics call is deliberately not awaited but handles its own rejection.
export type Ticket = { id: string; subject: string }

export type TicketStore = {
  create: (subject: string) => Promise<Ticket>
}

export type Tracker = {
  track: (event: string, id: string) => Promise<void>
}

export async function openTicket(
  store: TicketStore,
  tracker: Tracker,
  subject: string,
) {
  const ticket = await store.create(subject.trim())

  void tracker.track('ticket.opened', ticket.id).catch((error: unknown) => {
    console.warn('Tracking failed', error)
  })

  return ticket
}
