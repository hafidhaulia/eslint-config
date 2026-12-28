// @path src/app/contact/_components/contact-form.tsx
// @why The form uses useActionState and shows the error and the pending state from the Server Action.
'use client'

import { useActionState } from 'react'

export interface ContactState {
  status: 'idle' | 'sent' | 'error'
  message: string | null
}

interface ContactFormProps {
  action: (previous: ContactState, formData: FormData) => Promise<ContactState>
}

const initialState: ContactState = { status: 'idle', message: null }

export function ContactForm({ action }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState)

  if (state.status === 'sent') {
    return <p role="status">Thank you. We will answer in one working day.</p>
  }

  return (
    <form action={formAction}>
      <label htmlFor="contact-email">Email</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" required />

      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="message" rows={5} required />

      {state.status === 'error' && <p role="alert">{state.message}</p>}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Sending' : 'Send'}
      </button>
    </form>
  )
}
