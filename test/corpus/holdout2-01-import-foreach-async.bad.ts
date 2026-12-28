// @path src/lib/orders/import-orders.ts
// @why The function returns before any row is saved, and a failed save is an unhandled rejection.
type OrderRow = { externalId: string, customerEmail: string, totalCents: number }
type ImportSummary = { received: number, saved: number }

declare const db: {
  order: {
    upsert: (args: {
      where: { externalId: string }
      create: OrderRow
      update: Partial<OrderRow>
    }) => Promise<OrderRow>
  }
}

export async function importOrders(rows: OrderRow[]): Promise<ImportSummary> {
  const validRows = rows.filter(row => row.totalCents > 0)
  let saved = 0

  validRows.forEach(async (row) => { // BAD
    await db.order.upsert({
      where: { externalId: row.externalId },
      create: row,
      update: { totalCents: row.totalCents },
    })
    saved += 1
  })

  return { received: rows.length, saved }
}
