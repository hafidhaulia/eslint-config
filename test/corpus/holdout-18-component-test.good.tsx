// @path src/components/counter.test.tsx
// @why A Testing Library test that queries by role and asserts on what the user sees.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

function Counter({ onChange }: { onChange?: (count: number) => void }) {
  const [count, setCount] = useState(0)

  function handleClick() {
    const next = count + 1
    setCount(next)
    onChange?.(next)
  }

  return <button type="button" onClick={handleClick}>{`Clicked ${count} times`}</button>
}

describe('Counter', () => {
  afterEach(cleanup)

  it('starts at zero', () => {
    render(<Counter />)

    expect(screen.getByRole('button').textContent).toBe('Clicked 0 times')
  })

  it('reports each click', () => {
    const onChange = vi.fn()
    render(<Counter onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Clicked 0 times' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clicked 1 times' }))

    expect(screen.getByRole('button', { name: 'Clicked 2 times' })).toBeDefined()
    expect(onChange.mock.calls).toEqual([[1], [2]])
  })
})
