// @path src/components/reply-counter.tsx
// @why Calling a state setter during render loops forever.
'use client'

import { useState } from 'react'

type Reply = { id: string; text: string }

export function ReplyCounter({ replies }: { replies: Reply[] }) {
  const [total, setTotal] = useState(0)
  const [open, setOpen] = useState(false)

  setTotal(replies.length) // BAD

  return (
    <div>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        {total} replies
      </button>
      {open ? (
        <ul>
          {replies.map((reply) => (
            <li key={reply.id}>{reply.text}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
