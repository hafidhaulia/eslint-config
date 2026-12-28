// @path src/hooks/use-window-width.ts
// @why The resize listener is never removed, so each mount leaks one more handler.
'use client'

import { useEffect, useState } from 'react'

export function useWindowWidth(): number | null {
  const [width, setWidth] = useState<number | null>(null)

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth)
    }
    window.addEventListener('resize', handleResize) // BAD
  }, [])

  return width
}
