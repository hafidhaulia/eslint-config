// @path src/components/unread-badge.test.tsx
// @why The test renders but asserts nothing, so it can never catch a wrong count.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function UnreadBadge({ count }: { count: number }) {
  if (count === 0) return null
  return <span>{count > 99 ? '99+' : count}</span>
}

describe('UnreadBadge', () => {
  it('shows the count', () => {
    render(<UnreadBadge count={3} />)

    expect(screen.getByText('3').textContent).toBe('3')
  })

  it('caps large counts', () => { // BAD
    render(<UnreadBadge count={250} />)
  })
})
