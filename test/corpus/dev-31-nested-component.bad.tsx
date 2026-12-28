// @path src/components/a.tsx
// @why A component defined in a component loses its state
'use client'

export function A() {
  function Row() { // BAD
    return <p>row</p>
  }
  return <Row />
}
