// @path src/components/open-tickets.tsx
// @why Client components cannot be async functions.
'use client'

type Ticket = {
  id: string
  subject: string
}

async function getTickets() {
  const res = await fetch('/api/tickets?status=open')
  if (!res.ok) {
    throw new Error('Failed to load tickets')
  }
  return (await res.json()) as Ticket[]
}

export default async function OpenTickets() { // BAD
  const tickets = await getTickets()

  return (
    <ul>
      {tickets.map((ticket) => (
        <li key={ticket.id}>{ticket.subject}</li>
      ))}
    </ul>
  )
}
