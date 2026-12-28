// @path src/components/ticket-panel.tsx
// @why A hook is called after an early return, which breaks hook order between renders.
'use client'

import { useState } from 'react'

type Ticket = {
  id: string
  subject: string
  body: string
}

export function TicketPanel({ ticket }: { ticket: Ticket | null }) {
  if (!ticket) {
    return <p>Select a ticket to reply.</p>
  }

  const [draft, setDraft] = useState('') // BAD

  return (
    <section>
      <h2>{ticket.subject}</h2>
      <p>{ticket.body}</p>
      <label>
        Reply
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
    </section>
  )
}
