// @path src/components/promo-code-form.tsx
// @why The submit handler never calls preventDefault, so the browser reloads the page and drops the request.
'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'

declare function applyPromo(code: string): Promise<{ discountCents: number }>

export function PromoCodeForm() {
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(_event: FormEvent<HTMLFormElement>) { // BAD
    try {
      const result = await applyPromo(code)
      setMessage(`Saved ${(result.discountCents / 100).toFixed(2)}`)
    }
    catch {
      setMessage('That code is not valid')
    }
  }

  return (
    <form onSubmit={event => void handleSubmit(event)}>
      <label htmlFor="promo">Promo code</label>
      <input id="promo" value={code} onChange={e => setCode(e.target.value)} />
      <button type="submit">Apply</button>
      <p role="status">{message}</p>
    </form>
  )
}
