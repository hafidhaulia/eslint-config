// @path src/components/reply-list.tsx
// @why A state update during render is guarded by a previous value comparison, as React documents.
'use client'

import { useState } from 'react'

type Reply = { id: string; text: string }

type Props = {
  ticketId: string
  replies: Reply[]
}

export function ReplyList({ ticketId, replies }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [previousId, setPreviousId] = useState(ticketId)

  if (ticketId !== previousId) {
    setPreviousId(ticketId)
    setExpanded(false)
  }

  const visible = expanded ? replies : replies.slice(0, 3)

  return (
    <div>
      <ul>
        {visible.map((reply) => (
          <li key={reply.id}>{reply.text}</li>
        ))}
      </ul>
      <button type="button" onClick={() => setExpanded((value) => !value)}>
        {expanded ? 'Show fewer' : 'Show all'}
      </button>
    </div>
  )
}
