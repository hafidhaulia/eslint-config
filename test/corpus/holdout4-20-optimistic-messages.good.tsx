// @path src/components/chat/thread.tsx
// @why The optimistic update makes a new array, and the action runs in the form transition.
'use client'

import { useOptimistic, useRef } from 'react'

interface Message {
  id: string
  text: string
  pending?: boolean
}

interface ThreadProps {
  messages: Message[]
  sendMessage: (text: string) => Promise<void>
}

export function Thread({ messages, sendMessage }: ThreadProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(
    messages,
    (current: Message[], text: string) => [
      ...current,
      { id: `pending-${current.length}`, text, pending: true },
    ],
  )

  async function formAction(formData: FormData) {
    const text = formData.get('text')
    if (typeof text !== 'string' || text.trim() === '') {
      return
    }
    addOptimisticMessage(text)
    formRef.current?.reset()
    await sendMessage(text)
  }

  return (
    <section aria-label="Thread">
      <ol>
        {optimisticMessages.map(message => (
          <li key={message.id}>
            {message.text}
            {message.pending === true && <small> Sending</small>}
          </li>
        ))}
      </ol>
      <form ref={formRef} action={formAction}>
        <input name="text" aria-label="Message" autoComplete="off" />
        <button type="submit">Send</button>
      </form>
    </section>
  )
}
