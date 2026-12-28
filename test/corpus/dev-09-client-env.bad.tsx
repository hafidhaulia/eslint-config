// @path src/components/a.tsx
// @why A server variable is undefined in the browser
'use client'

export function A() {
  return <p>{process.env.DATABASE_URL}</p> // BAD
}
