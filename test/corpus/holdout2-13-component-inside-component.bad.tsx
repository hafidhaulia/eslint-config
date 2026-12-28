// @path src/components/settings/address-form.tsx
// @why Field is a new component type on every render, so each key press remounts the input and drops focus.
'use client'

import { useState } from 'react'

type Address = { street: string, city: string, postalCode: string }

const emptyAddress: Address = { street: '', city: '', postalCode: '' }

export function AddressForm({ onSave }: { onSave: (address: Address) => void }) {
  const [address, setAddress] = useState(emptyAddress)

  const Field = ({ name, label }: { name: keyof Address, label: string }) => ( // BAD
    <label>
      {label}
      <input
        name={name}
        value={address[name]}
        onChange={(event) => {
          const { value } = event.target
          setAddress(current => ({ ...current, [name]: value }))
        }}
      />
    </label>
  )

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSave(address)
      }}
    >
      <Field name="street" label="Street" />
      <Field name="city" label="City" />
      <Field name="postalCode" label="Postal code" />
      <button type="submit">Save address</button>
    </form>
  )
}
