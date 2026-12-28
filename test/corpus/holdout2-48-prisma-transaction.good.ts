// @path src/lib/accounts/transfer-funds.ts
// @why Both balance updates run in one transaction, and the first one checks the balance in the query.
type AccountDelegate = {
  updateMany: (args: {
    where: { id: string, balanceCents?: { gte: number } }
    data: { balanceCents: { increment: number } | { decrement: number } }
  }) => Promise<{ count: number }>
}

type TransactionClient = { account: AccountDelegate }

declare const prisma: {
  $transaction: <T>(run: (tx: TransactionClient) => Promise<T>) => Promise<T>
}

type TransferInput = { fromId: string, toId: string, amountCents: number }

export async function transferFunds({ fromId, toId, amountCents }: TransferInput): Promise<void> {
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
    throw new RangeError('The amount must be a positive number of cents')
  }

  await prisma.$transaction(async (tx) => {
    const debit = await tx.account.updateMany({
      where: { id: fromId, balanceCents: { gte: amountCents } },
      data: { balanceCents: { decrement: amountCents } },
    })
    if (debit.count !== 1) {
      throw new Error('Insufficient balance or unknown account')
    }

    const credit = await tx.account.updateMany({
      where: { id: toId },
      data: { balanceCents: { increment: amountCents } },
    })
    if (credit.count !== 1) {
      throw new Error('Unknown destination account')
    }
  })
}
