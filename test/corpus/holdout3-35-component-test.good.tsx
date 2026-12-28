// @path src/components/confirm-button.test.tsx
// @why A normal Testing Library test with a local component and awaited findByRole.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

function ConfirmButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false)

  return (
    <button type="button" onClick={() => (armed ? onConfirm() : setArmed(true))}>
      {armed ? 'Confirm' : 'Delete'}
    </button>
  )
}

afterEach(cleanup)

describe('ConfirmButton', () => {
  it('needs two clicks', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmButton onConfirm={onConfirm} />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).not.toHaveBeenCalled()

    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })
})
