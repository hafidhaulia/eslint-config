// @path src/components/ticket-panel.tsx
// @why Hooks run before the early return, and a key on the form resets the draft per ticket.
'use client'

import { useState } from 'react'

type Ticket = { id: string; subject: string }

function ReplyForm({ ticket }: { ticket: Ticket }) {
  const [draft, setDraft] = useState('')

  return (
    <label>
      Reply to {ticket.subject}
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
    </label>
  )
}

export function TicketPanel({ ticket }: { ticket: Ticket | null }) {
  const [collapsed, setCollapsed] = useState(false)

  if (!ticket) {
    return <p>Select a ticket to reply.</p>
  }

  return (
    <section>
      <button type="button" onClick={() => setCollapsed((value) => !value)}>
        {collapsed ? 'Expand' : 'Collapse'}
      </button>
      {collapsed ? null : <ReplyForm key={ticket.id} ticket={ticket} />}
    </section>
  )
}
