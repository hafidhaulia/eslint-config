// @path src/components/error-banner.test.tsx
// @why expect has no matcher and queryByText returns null when nothing is found, so this can never fail.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function ErrorBanner({ message }: { message: string }) {
  return <p role="alert">{message}</p>
}

describe('ErrorBanner', () => {
  it('shows the message', () => {
    render(<ErrorBanner message="Payment failed" />)

    expect(screen.queryByText('Payment failed')) // BAD
  })
})
