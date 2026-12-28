// @path src/components/a.tsx
// @why window does not exist while the server renders
'use client'

export function A() {
  const width = window.innerWidth // BAD
  return <p>{width}</p>
}
