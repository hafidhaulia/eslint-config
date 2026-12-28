// @path src/lib/orders/status-message.ts
// @why The refunded status has no case, so the customer gets an empty message.
type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'refunded'

export function statusMessage(status: OrderStatus): string {
  let message = ''

  switch (status) { // BAD
    case 'pending':
      message = 'We are preparing your order'
      break
    case 'shipped':
      message = 'Your order is on its way'
      break
    case 'delivered':
      message = 'Your order has arrived'
      break
  }

  return message
}
