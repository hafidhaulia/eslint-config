// @path src/app/page.tsx
// @why A hook in a server component without use client
import { useState } from 'react'

export default function Page() {
  const [open] = useState(false) // BAD
  return <p>{String(open)}</p>
}
