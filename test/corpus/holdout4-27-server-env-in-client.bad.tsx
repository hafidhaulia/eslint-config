// @path src/components/booking/map-link.tsx
// @why Only NEXT_PUBLIC_ variables reach the browser, so the key is undefined in this client component.
'use client'

import { useState } from 'react'

interface MapPreviewProps {
  latitude: number
  longitude: number
  hotelName: string
}

function buildMapUrl(latitude: number, longitude: number) {
  const url = new URL('https://maps.example.com/static')
  url.searchParams.set('center', `${latitude},${longitude}`)
  url.searchParams.set('zoom', '14')
  url.searchParams.set('key', process.env.MAPS_API_KEY ?? '') // BAD
  return url.toString()
}

export function MapPreview({ latitude, longitude, hotelName }: MapPreviewProps) {
  const [open, setOpen] = useState(false)

  return (
    <section>
      <button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {open ? 'Hide map' : 'Show map'}
      </button>
      {open && (
        <iframe
          title={`Map of ${hotelName}`}
          src={buildMapUrl(latitude, longitude)}
          sandbox="allow-scripts"
          loading="lazy"
        />
      )}
    </section>
  )
}
