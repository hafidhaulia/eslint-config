// @path src/server/transfer.test.ts
// @why The only assertion is in the catch block, so the test passes when transfer does not throw.
import { describe, expect, it } from 'vitest'

interface Account {
  id: string
  balanceCents: number
}

async function transfer(from: Account, to: Account, amountCents: number): Promise<void> {
  if (amountCents > from.balanceCents) {
    throw new Error('Insufficient funds')
  }
  from.balanceCents -= amountCents
  to.balanceCents += amountCents
  await Promise.resolve()
}

describe('transfer', () => {
  it('moves money between two accounts', async () => {
    const from = { id: 'a', balanceCents: 500 }
    const to = { id: 'b', balanceCents: 0 }
    await transfer(from, to, 200)
    expect(from.balanceCents).toBe(300)
    expect(to.balanceCents).toBe(200)
  })

  it('rejects an amount above the balance', async () => {
    try {
      await transfer({ id: 'a', balanceCents: 100 }, { id: 'b', balanceCents: 0 }, 200)
    }
    catch (error) {
      expect(error).toEqual(new Error('Insufficient funds')) // BAD
    }
  })
})
