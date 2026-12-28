// @path src/components/chat/chat-room.tsx
// @why The effect does not depend on roomId, so the component stays connected to the first room.
'use client'

import { useEffect, useState } from 'react'

type Message = { id: string, author: string, text: string }
type Connection = { disconnect: () => void }

declare function connectToRoom(roomId: string, onMessage: (message: Message) => void): Connection

export function ChatRoom({ roomId, title }: { roomId: string, title: string }) {
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    const connection = connectToRoom(roomId, (message) => {
      setMessages(previous => [...previous, message])
    })

    return () => {
      connection.disconnect()
    }
  }, []) // BAD

  return (
    <section aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {messages.map(message => (
          <li key={message.id}>
            <strong>{message.author}</strong>
            {' '}
            {message.text}
          </li>
        ))}
      </ul>
    </section>
  )
}
