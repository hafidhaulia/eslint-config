// @path src/components/blocked-countries.tsx
// @why push and sort act on a fresh copy before it is stored in state.
'use client'

import { useState } from 'react'

export function BlockedCountries({ initial }: { initial: string[] }) {
  const [countries, setCountries] = useState<string[]>(initial)
  const [draft, setDraft] = useState('')

  function add() {
    const code = draft.trim().toUpperCase()
    if (code.length !== 2 || countries.includes(code)) {
      return
    }
    const next = [...countries]
    next.push(code)
    next.sort((a, b) => a.localeCompare(b))
    setCountries(next)
    setDraft('')
  }

  return (
    <div>
      <input aria-label="Country code" value={draft} onChange={e => setDraft(e.target.value)} />
      <button type="button" onClick={add}>
        Block
      </button>
      <ul>
        {countries.map(code => <li key={code}>{code}</li>)}
      </ul>
    </div>
  )
}
