// @path src/app/invoices/error.tsx
// @why error.tsx must be a Client Component, so without 'use client' the build fails.
interface ErrorPageProps {
  error: Error & { digest?: string }
}

export default function InvoicesError({ error }: ErrorPageProps) { // BAD
  return (
    <main>
      <h1>Could not load invoices</h1>
      {error.digest === undefined ? null : <p>{`Reference: ${error.digest}`}</p>}
    </main>
  )
}
