// @path src/server/shop/price-order.ts
// @why find can return undefined for a removed product, and the ! hides that crash from the compiler.
interface Product {
  sku: string
  priceCents: number
  taxRate: number
}

interface OrderLine {
  sku: string
  quantity: number
}

interface PricedLine extends OrderLine {
  netCents: number
  taxCents: number
}

export function priceOrder(lines: OrderLine[], catalog: Product[]): PricedLine[] {
  return lines.map((line) => {
    const product = catalog.find(item => item.sku === line.sku)! // BAD
    const netCents = product.priceCents * line.quantity

    return {
      ...line,
      netCents,
      taxCents: Math.round(netCents * product.taxRate),
    }
  })
}

export function sumOrder(lines: PricedLine[]): number {
  return lines.reduce((sum, line) => sum + line.netCents + line.taxCents, 0)
}
