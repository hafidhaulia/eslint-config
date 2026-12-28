// @path src/lib/shipping/create-shipment.ts
// @why The promise is returned without await inside try, so the catch block never sees the rejection.
type Address = { line1: string, city: string, postalCode: string, country: string }
type Shipment = { trackingNumber: string, carrier: string }

declare const carrierClient: {
  createShipment: (input: { orderId: string, address: Address }) => Promise<Shipment>
}
declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

export class ShipmentError extends Error {
  constructor(readonly orderId: string, options?: ErrorOptions) {
    super(`Could not create a shipment for order ${orderId}`, options)
    this.name = 'ShipmentError'
  }
}

export async function createShipment(orderId: string, address: Address): Promise<Shipment> {
  if (address.country !== 'ID') {
    throw new RangeError(`Unsupported country: ${address.country}`)
  }

  try {
    return carrierClient.createShipment({ orderId, address }) // BAD
  }
  catch (error) {
    logger.error('Carrier request failed', { orderId, error })
    throw new ShipmentError(orderId, { cause: error })
  }
}
