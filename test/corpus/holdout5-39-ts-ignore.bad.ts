// @path src/lib/inventory/adjust.ts
// @why ts-ignore silences a type error instead of fixing it.
export type StockItem = {
  sku: string
  onHand: number
}

export type Adjustment = {
  sku: string
  delta: string
}

export function applyAdjustment(
  item: StockItem,
  adjustment: Adjustment,
): StockItem {
  if (item.sku !== adjustment.sku) {
    return item
  }

  // BAD-NEXT
  // @ts-ignore
  const onHand: number = item.onHand + adjustment.delta

  return { ...item, onHand }
}
