// @path src/app/page.tsx
// @why metadata cannot be exported from a client component
'use client'

export const metadata = { title: 'Home' } // BAD

export default function Page() {
  return <p>Home</p>
}
