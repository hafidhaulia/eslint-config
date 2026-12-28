// @path src/components/admin/customer-notes.tsx
// @why customerId is not in the dependency list, so the notes of the first customer stay visible after a switch.
'use client'

import { useEffect, useState } from 'react'

interface Note {
  id: string
  text: string
}

declare function fetchNotes(customerId: string, signal: AbortSignal): Promise<Note[]>

export function CustomerNotes({ customerId }: { customerId: string }) {
  const [notes, setNotes] = useState<Note[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchNotes(customerId, controller.signal)
      .then((result) => {
        setNotes(result)
        setFailed(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailed(true)
        }
      })
    return () => controller.abort()
  }, []) // BAD

  if (failed) {
    return <p role="alert">Notes could not be loaded.</p>
  }

  return (
    <ul>
      {notes.map(note => <li key={note.id}>{note.text}</li>)}
    </ul>
  )
}
