// @path src/app/user.tsx
// @why A client component cannot be async
'use client'

export default async function User() { // BAD
  const response = await fetch('/api/user')
  return <p>{response.status}</p>
}
