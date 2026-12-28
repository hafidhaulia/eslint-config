// @path src/lib/orders/summarize-order.ts
// @why The any parameter turns off type checking, so a renamed or missing field compiles and fails at runtime.
interface OrderSummary {
  itemCount: number
  reference: string
}

export function summarizeOrder(order: any): OrderSummary { // BAD
  return {
    itemCount: order.items.length,
    reference: order.reference.toUpperCase(),
  }
}
