// @path src/components/users/user-greeting.test.tsx
// @why The test waits for async content with findBy queries and removes the DOM after each case.
import { cleanup, render, screen } from '@testing-library/react'
import { useEffect, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

type LoadName = (userId: string) => Promise<string>

function UserGreeting({ userId, loadName }: { userId: string, loadName: LoadName }) {
  const [greeting, setGreeting] = useState('Loading…')

  useEffect(() => {
    let active = true

    loadName(userId)
      .then((name) => {
        if (active) {
          setGreeting(`Hello, ${name}`)
        }
      })
      .catch(() => {
        if (active) {
          setGreeting('Could not load your name')
        }
      })

    return () => {
      active = false
    }
  }, [userId, loadName])

  return <h1>{greeting}</h1>
}

describe('UserGreeting', () => {
  afterEach(() => {
    cleanup()
  })

  it('greets the user by name', async () => {
    const loadName = vi.fn<LoadName>().mockResolvedValue('Ana')
    render(<UserGreeting userId="user-1" loadName={loadName} />)

    const heading = await screen.findByRole('heading', { name: 'Hello, Ana' })

    expect(heading.textContent).toBe('Hello, Ana')
    expect(loadName).toHaveBeenCalledWith('user-1')
  })

  it('shows a message when the request fails', async () => {
    const loadName = vi.fn<LoadName>().mockRejectedValue(new Error('offline'))
    render(<UserGreeting userId="user-1" loadName={loadName} />)

    expect(await screen.findByText('Could not load your name')).toBeDefined()
  })
})
