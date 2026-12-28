// @path src/components/address-form.tsx
// @why A component created during render is a new type each time, so the input remounts and loses focus on every key.
'use client'

import { useState } from 'react'

export function AddressForm() {
  const [city, setCity] = useState('')

  const CityField = () => ( // BAD
    <label>
      City
      <input name="city" value={city} onChange={event => setCity(event.target.value)} />
    </label>
  )

  return (
    <form action="/checkout/address">
      <CityField />
      <button type="submit">Save</button>
    </form>
  )
}
