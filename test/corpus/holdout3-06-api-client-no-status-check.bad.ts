// @path src/lib/api/charge-client.ts
// @why The response status is never checked, so a 4xx or 5xx body is treated as a successful charge.
import { z } from 'zod'

const chargeSchema = z.object({
  id: z.string().optional(),
  status: z.string().optional(),
})

export type Charge = z.infer<typeof chargeSchema>

export interface ChargeInput {
  amountCents: number
  currency: string
  source: string
}

export async function createCharge(input: ChargeInput, idempotencyKey: string): Promise<Charge> {
  const response = await fetch('https://api.payments.example.com/v1/charges', { // BAD
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(input),
  })

  const body: unknown = await response.json()
  return chargeSchema.parse(body)
}
