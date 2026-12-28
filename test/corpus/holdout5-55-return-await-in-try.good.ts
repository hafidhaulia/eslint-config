// @path src/server/notifications/deliver-webhook.ts
// @why The promise is awaited inside try and the new error keeps its cause.
export type Delivery = { url: string; body: string }

export type Transport = {
  post: (delivery: Delivery) => Promise<number>
}

export function signedDelivery(url: string, payload: object): Delivery {
  return { url, body: JSON.stringify(payload) }
}

export async function deliverWebhook(
  transport: Transport,
  delivery: Delivery,
): Promise<number> {
  try {
    return await transport.post(delivery)
  } catch (error) {
    throw new Error(`Webhook to ${delivery.url} failed`, { cause: error })
  }
}
