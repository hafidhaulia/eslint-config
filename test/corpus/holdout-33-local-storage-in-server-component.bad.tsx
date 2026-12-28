// @path src/app/welcome/page.tsx
// @why This is a Server Component, where localStorage does not exist, so the page throws on request.
import Link from 'next/link'

export default function WelcomePage() {
  const name = localStorage.getItem('display-name') ?? 'guest' // BAD

  return (
    <main>
      <h1>{`Welcome, ${name}`}</h1>
      <Link href="/dashboard">Open dashboard</Link>
    </main>
  )
}
