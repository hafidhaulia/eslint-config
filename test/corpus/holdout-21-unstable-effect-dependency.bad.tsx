// @path src/components/chat-room.tsx
// @why The options object is new on every render, so the socket reconnects each time the user types.
'use client'

import { useEffect, useState } from 'react'

interface ConnectionOptions {
  roomId: string
  transport: 'websocket'
}

declare function connect(options: ConnectionOptions): { close: () => void }

export function ChatRoom({ roomId }: { roomId: string }) {
  const [message, setMessage] = useState('')
  const options: ConnectionOptions = { roomId, transport: 'websocket' } // BAD

  useEffect(() => {
    const connection = connect(options)
    return () => {
      connection.close()
    }
  }, [options])

  return (
    <label>
      Message
      <input value={message} onChange={event => setMessage(event.target.value)} />
    </label>
  )
}
