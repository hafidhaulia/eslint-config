// @path src/components/message-thread.tsx
// @why Shows a message at once with useOptimistic and lets the server action confirm it.
'use client'

import { useOptimistic, useRef } from 'react'

interface Message {
  id: string
  sending?: boolean
  text: string
}

interface MessageThreadProps {
  messages: Message[]
  sendMessage: (text: string) => Promise<void>
}

export function MessageThread({ messages, sendMessage }: MessageThreadProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (current: Message[], text: string) => [...current, { id: `pending-${current.length}`, sending: true, text }],
  )

  async function formAction(formData: FormData) {
    const text = formData.get('message')
    if (typeof text !== 'string' || text.trim() === '') {
      return
    }
    addOptimisticMessage(text)
    formRef.current?.reset()
    await sendMessage(text)
  }

  return (
    <>
      <ul>
        {optimisticMessages.map(message => (
          <li key={message.id}>
            {message.text}
            {message.sending && <small> (Sending…)</small>}
          </li>
        ))}
      </ul>
      <form ref={formRef} action={formAction}>
        <input type="text" name="message" aria-label="Message" />
        <button type="submit">Send</button>
      </form>
    </>
  )
}
