// @path src/lib/webhooks/parse-event.ts
// @why The type guard always returns true, so it tells the compiler that any payload is a valid event.
export interface ShipmentEvent {
  type: 'shipment.updated'
  shipmentId: string
  status: 'in_transit' | 'delivered' | 'returned'
}

const isShipmentEvent = (value: unknown): value is ShipmentEvent => true // BAD

export function parseShipmentEvent(rawBody: string): ShipmentEvent {
  const payload: unknown = JSON.parse(rawBody)

  if (!isShipmentEvent(payload)) {
    throw new TypeError('The webhook body is not a shipment event')
  }

  return payload
}

export function describeShipment(event: ShipmentEvent): string {
  switch (event.status) {
    case 'in_transit':
      return `Shipment ${event.shipmentId} is on its way`
    case 'delivered':
      return `Shipment ${event.shipmentId} has arrived`
    case 'returned':
      return `Shipment ${event.shipmentId} was sent back`
  }
}
