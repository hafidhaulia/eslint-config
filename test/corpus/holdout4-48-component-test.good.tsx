// @path src/components/quantity-input.test.tsx
// @why The test uses roles and checks both the callback and the limit of the control.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

interface QuantityInputProps {
  value: number
  max: number
  onChange: (value: number) => void
}

function QuantityInput({ value, max, onChange }: QuantityInputProps) {
  return (
    <div role="group" aria-label="Quantity">
      <button type="button" disabled={value <= 1} onClick={() => onChange(value - 1)}>Less</button>
      <output>{value}</output>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)}>More</button>
    </div>
  )
}

describe('QuantityInput', () => {
  afterEach(() => {
    cleanup()
  })

  it('reports the next value', () => {
    const onChange = vi.fn<(value: number) => void>()
    render(<QuantityInput value={2} max={5} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'More' }))

    expect(onChange).toHaveBeenCalledExactlyOnceWith(3)
  })

  it('does not go above the maximum', () => {
    const onChange = vi.fn<(value: number) => void>()
    render(<QuantityInput value={5} max={5} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'More' }))

    expect(onChange).not.toHaveBeenCalled()
  })
})
