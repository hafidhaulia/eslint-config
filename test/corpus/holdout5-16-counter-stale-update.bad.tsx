// @path src/components/quantity-picker.tsx
// @why The second update after an await uses the stale count captured before it.
'use client'

import { useState } from 'react'

type Props = {
  reserve: () => Promise<void>
}

export function QuantityPicker({ reserve }: Props) {
  const [count, setCount] = useState(0)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    try {
      await reserve()
      setCount(count + 1) // BAD
    } catch {
      setError('Could not reserve the item')
    }
  }

  return (
    <div>
      <button type="button" onClick={() => void handleClick()}>
        Reserve one
      </button>
      <output>{count}</output>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  )
}
