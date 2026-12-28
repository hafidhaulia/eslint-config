// @path src/components/unread-badge.test.tsx
// @why The second test asserts through a helper function.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function UnreadBadge({ count }: { count: number }) {
  if (count === 0) return null
  return <span>{count > 99 ? '99+' : count}</span>
}

function expectBadge(count: number, label: string) {
  render(<UnreadBadge count={count} />)
  expect(screen.getByText(label).textContent).toBe(label)
}

describe('UnreadBadge', () => {
  it('renders nothing for zero', () => {
    const { container } = render(<UnreadBadge count={0} />)

    expect(container.innerHTML).toBe('')
  })

  it('caps large counts', () => {
    expectBadge(250, '99+')
  })
})
