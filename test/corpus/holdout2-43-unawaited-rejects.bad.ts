// @path src/lib/transfers/create-transfer.test.ts
// @why The rejects assertion is not awaited, so the test can end before the check runs.
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Transfer = { from: string, to: string, amountCents: number }

const getBalance = vi.fn<(accountId: string) => Promise<number>>()

async function createTransfer(transfer: Transfer): Promise<Transfer> {
  const balance = await getBalance(transfer.from)
  if (balance < transfer.amountCents) {
    throw new Error('Insufficient balance')
  }
  return transfer
}

describe('createTransfer', () => {
  beforeEach(() => {
    getBalance.mockReset()
  })

  it('returns the transfer when the balance is high enough', async () => {
    getBalance.mockResolvedValue(5_000)

    const transfer = await createTransfer({ from: 'a', to: 'b', amountCents: 1_000 })

    expect(transfer.amountCents).toBe(1_000)
  })

  it('rejects when the balance is too low', () => {
    getBalance.mockResolvedValue(500)

    expect(createTransfer({ from: 'a', to: 'b', amountCents: 1_000 })).rejects.toThrow('Insufficient balance') // BAD
  })
})
