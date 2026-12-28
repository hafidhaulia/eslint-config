// @path src/app/checkout/error.tsx
// @why An error.tsx file must be a client component, and this one has no "use client" directive.
type CheckoutErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function CheckoutError({ error, reset }: CheckoutErrorProps) { // BAD
  return (
    <main role="alert">
      <h1>We could not load the checkout</h1>
      <p>You have not been charged. Try again in a moment.</p>
      {error.digest !== undefined && (
        <p>
          Error code:
          {' '}
          <code>{error.digest}</code>
        </p>
      )}
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  )
}
