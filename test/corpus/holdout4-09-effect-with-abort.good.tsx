// @path src/components/shop/stock-status.tsx
// @why The effect aborts the old request and lists its dependency. Looks like a fetch race in an effect.
'use client'

import { useEffect, useState } from 'react'

interface Stock {
  sku: string
  available: number
}

declare function fetchStock(sku: string, signal: AbortSignal): Promise<Stock>

export function StockStatus({ sku }: { sku: string }) {
  const [stock, setStock] = useState<Stock | null>(null)
  const [failedSku, setFailedSku] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchStock(sku, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setStock(result)
          setFailedSku(null)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailedSku(sku)
        }
      })

    return () => controller.abort()
  }, [sku])

  if (failedSku === sku) {
    return <p role="alert">The stock level is not available.</p>
  }
  if (stock?.sku !== sku) {
    return <p>Checking stock</p>
  }
  return <p>{stock.available > 0 ? `${stock.available} in stock` : 'Sold out'}</p>
}
