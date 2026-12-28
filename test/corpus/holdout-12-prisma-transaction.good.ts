// @path src/lib/transfers/create-transfer.ts
// @why An interactive transaction with a conditional update that cannot overdraw the account.
interface Transfer {
  amountInCents: number
  fromId: string
  id: string
  toId: string
}

interface TransactionClient {
  account: {
    update: (args: { data: { balance: { increment: number } }, where: { id: string } }) => Promise<unknown>
    updateMany: (args: {
      data: { balance: { decrement: number } }
      where: { balance: { gte: number }, id: string }
    }) => Promise<{ count: number }>
  }
  transfer: { create: (args: { data: Omit<Transfer, 'id'> }) => Promise<Transfer> }
}

declare const prisma: {
  $transaction: <T>(callback: (tx: TransactionClient) => Promise<T>) => Promise<T>
}

export class InsufficientFundsError extends Error {
  override name = 'InsufficientFundsError'
}

export async function createTransfer({ amountInCents, fromId, toId }: Omit<Transfer, 'id'>): Promise<Transfer> {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.account.updateMany({
      data: { balance: { decrement: amountInCents } },
      where: { balance: { gte: amountInCents }, id: fromId },
    })
    if (count === 0) {
      throw new InsufficientFundsError(`Account ${fromId} does not have enough funds`)
    }

    await tx.account.update({
      data: { balance: { increment: amountInCents } },
      where: { id: toId },
    })

    return tx.transfer.create({ data: { amountInCents, fromId, toId } })
  })
}
