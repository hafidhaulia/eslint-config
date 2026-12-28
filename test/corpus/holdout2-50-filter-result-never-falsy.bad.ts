// @path src/lib/inventory/reserve-stock.ts
// @why filter always returns an array, so the check never fires and an empty reservation is created.
type StockLot = { id: string, sku: string, available: number, expiresAt: Date }
type Reservation = { sku: string, lotIds: string[] }

declare const db: {
  stockLot: { findMany: (args: { where: { sku: string } }) => Promise<StockLot[]> }
  reservation: { create: (args: { data: Reservation }) => Promise<Reservation> }
}

export class OutOfStockError extends Error {
  constructor(readonly sku: string) {
    super(`No stock available for ${sku}`)
    this.name = 'OutOfStockError'
  }
}

export async function reserveStock(sku: string, now: Date): Promise<Reservation> {
  const lots = await db.stockLot.findMany({ where: { sku } })
  const usableLots = lots.filter(lot => lot.available > 0 && lot.expiresAt > now)

  if (!usableLots) { // BAD
    throw new OutOfStockError(sku)
  }

  return db.reservation.create({
    data: { sku, lotIds: usableLots.map(lot => lot.id) },
  })
}
