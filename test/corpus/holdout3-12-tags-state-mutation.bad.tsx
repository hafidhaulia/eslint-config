// @path src/components/blocked-countries.tsx
// @why The state array is mutated and set again, so React sees the same reference and does not re-render.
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
    countries.push(code) // BAD
    setCountries(countries)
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
