// @path src/components/refund-form.tsx
// @why A component declared inside render is remounted on every keystroke and the input loses focus.
'use client'

import { useState } from 'react'

export function RefundForm({ onRefund }: { onRefund: (reason: string) => void }) {
  const [reason, setReason] = useState('')

  const ReasonField = () => ( // BAD
    <label>
      Reason
      <input value={reason} onChange={e => setReason(e.target.value)} />
    </label>
  )

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onRefund(reason)
      }}
    >
      <ReasonField />
      <button type="submit" disabled={reason.length === 0}>
        Refund
      </button>
    </form>
  )
}
