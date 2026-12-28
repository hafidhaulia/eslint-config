// @path src/server/notifications/deliver-webhook.ts
// @why Returning the promise without await inside try means the catch never sees the rejection.
export type Delivery = {
  url: string
  body: string
}

export type Transport = {
  post: (delivery: Delivery) => Promise<number>
}

export type Logger = {
  error: (message: string, cause: unknown) => void
}

export async function deliverWebhook(
  transport: Transport,
  logger: Logger,
  delivery: Delivery,
): Promise<number> {
  try {
    return transport.post(delivery) // BAD
  } catch (error) {
    logger.error(`Webhook to ${delivery.url} failed`, error)
    throw new Error('Webhook delivery failed', { cause: error })
  }
}
