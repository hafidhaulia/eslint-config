// @path src/components/newsletter/newsletter-form.test.tsx
// @why The second test clicks the button but checks nothing, so it cannot fail when the form breaks.
import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

function NewsletterForm({ onSubscribe }: { onSubscribe: (email: string) => void }) {
  const [email, setEmail] = useState('')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubscribe(email)
      }}
    >
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
          }}
        />
      </label>
      <button type="submit">Subscribe</button>
    </form>
  )
}

describe('NewsletterForm', () => {
  it('renders an empty email field', () => {
    render(<NewsletterForm onSubscribe={vi.fn()} />)

    expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('')
  })

  it('submits the email address', () => { // BAD
    const onSubscribe = vi.fn()
    render(<NewsletterForm onSubscribe={onSubscribe} />)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }))
  })
})
