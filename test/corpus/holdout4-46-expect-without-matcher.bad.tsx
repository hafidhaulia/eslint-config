// @path src/components/stock-label.test.tsx
// @why expect has no matcher, so the test checks nothing and can never fail.
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

function StockLabel({ quantity }: { quantity: number }) {
  if (quantity === 0) {
    return <p>Sold out</p>
  }
  return <p>{quantity < 5 ? `Only ${quantity} left` : 'In stock'}</p>
}

afterEach(cleanup)

describe('StockLabel', () => {
  it('shows when a product is sold out', () => {
    render(<StockLabel quantity={0} />)
    expect(screen.getByText('Sold out').tagName).toBe('P')
  })

  it('warns when few items are left', () => {
    render(<StockLabel quantity={3} />)
    expect(screen.queryByText('Only 3 left') !== null) // BAD
  })

  it('shows a normal stock level', () => {
    render(<StockLabel quantity={20} />)
    expect(screen.getByText('In stock').tagName).toBe('P')
  })
})
