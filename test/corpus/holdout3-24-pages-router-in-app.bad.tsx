// @path src/app/login/login-form.tsx
// @why useRouter from next/router throws in the App Router.
'use client'

import { useRouter } from 'next/router' // BAD
import { useState } from 'react'

declare function signIn(email: string, password: string): Promise<boolean>

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')

  async function submit(form: FormData) {
    const email = form.get('email')
    const password = form.get('password')
    if (typeof email !== 'string' || typeof password !== 'string') {
      return
    }
    if (await signIn(email, password)) {
      await router.push('/dashboard')
    }
    else {
      setError('Wrong email or password')
    }
  }

  return (
    <form action={submit}>
      <input aria-label="Email" name="email" type="email" required />
      <input aria-label="Password" name="password" type="password" required />
      <button type="submit">Sign in</button>
      <p role="alert">{error}</p>
    </form>
  )
}
