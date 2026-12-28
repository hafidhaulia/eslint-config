// @path src/components/price-ticker.tsx
// @why A ref is read during render, so the result is not tracked by React and can be stale or differ between renders.
'use client'

import { useEffect, useRef } from 'react'

export function PriceTicker({ price }: { price: number }) {
  const previousPrice = useRef(price)

  useEffect(() => {
    previousPrice.current = price
  }, [price])

  const direction = price >= previousPrice.current ? 'up' : 'down' // BAD

  return <output data-direction={direction}>{price}</output>
}
