// @path src/components/a.tsx
// @why A derived value is copied to state in an effect
'use client'

import { useEffect, useState } from 'react'

export function A({ first, last }: { first: string, last: string }) {
  const [full, setFull] = useState('')
  useEffect(() => {
    setFull(`${first} ${last}`) // BAD
  }, [first, last])
  return <p>{full}</p>
}
