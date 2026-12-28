// @path src/lib/billing/payment-client.ts
// @why A live secret key is hardcoded in source.
type ChargeInput = {
  customerId: string
  amountInCents: number
}

const API_URL = 'https://api.payments.example.com/v1'
const SECRET_KEY = 'sk_LIVE_51Hc9QpL2mZx8vTqR4nWkYb7DfGj3sAe' // BAD

export async function createCharge(input: ChargeInput) {
  const res = await fetch(`${API_URL}/charges`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${SECRET_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(input),
  })

  if (!res.ok) {
    throw new Error(`Charge failed with ${res.status}`)
  }

  return (await res.json()) as { id: string }
}
