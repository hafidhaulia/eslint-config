// @path src/lib/inventory/reserve-stock.ts
// @why The empty catch hides a failed reservation and the caller is told it succeeded.
export type Line = {
  sku: string
  quantity: number
}

export type Warehouse = {
  reserve: (sku: string, quantity: number) => Promise<void>
}

export class StockReserver {
  private readonly warehouse: Warehouse

  constructor(warehouse: Warehouse) {
    this.warehouse = warehouse
  }

  async reserveAll(lines: Line[]): Promise<boolean> {
    for (const line of lines) {
      try {
        await this.warehouse.reserve(line.sku, line.quantity)
      } catch {} // BAD
    }

    return true
  }
}
