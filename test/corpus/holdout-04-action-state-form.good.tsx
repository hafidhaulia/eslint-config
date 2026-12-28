// @path src/components/newsletter-form.tsx
// @why Uses useActionState and useFormStatus with an action passed in from the server.
'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

interface FormState {
  message: string
  ok: boolean
}

interface NewsletterFormProps {
  subscribe: (state: FormState, formData: FormData) => Promise<FormState>
}

const initialState: FormState = { message: '', ok: false }

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Subscribing…' : 'Subscribe'}
    </button>
  )
}

export function NewsletterForm({ subscribe }: NewsletterFormProps) {
  const [state, formAction] = useActionState(subscribe, initialState)

  return (
    <form action={formAction}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required />
      <SubmitButton />
      <p aria-live="polite">{state.message}</p>
    </form>
  )
}
