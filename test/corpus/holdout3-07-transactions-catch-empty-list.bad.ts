// @path src/lib/transactions/get-transactions.ts
// @why A failed request is turned into an empty list, so the dashboard shows no transactions instead of an error.
import { z } from 'zod'

const transactionSchema = z.object({
  id: z.string(),
  amountCents: z.number().int(),
  createdAt: z.string(),
})

export type Transaction = z.infer<typeof transactionSchema>

async function request(merchantId: string): Promise<Transaction[]> {
  const response = await fetch(`https://ledger.internal/merchants/${encodeURIComponent(merchantId)}/transactions`)
  if (!response.ok) {
    throw new Error(`Ledger responded ${String(response.status)}`)
  }
  const body: unknown = await response.json()
  return z.array(transactionSchema).parse(body)
}

export async function getTransactions(merchantId: string): Promise<Transaction[]> {
  return request(merchantId).catch(() => []) // BAD
}
