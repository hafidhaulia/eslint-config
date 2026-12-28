// @path src/components/invoices/invoice-lines-field.tsx
// @why Rows can be removed, and each key is the stable id from useFieldArray, not the index.
'use client'

import type { Control, UseFormRegister } from 'react-hook-form'
import { useFieldArray } from 'react-hook-form'

type InvoiceValues = {
  customer: string
  lines: { description: string, quantity: number }[]
}

type InvoiceLinesFieldProps = {
  control: Control<InvoiceValues>
  register: UseFormRegister<InvoiceValues>
}

export function InvoiceLinesField({ control, register }: InvoiceLinesFieldProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' })

  return (
    <fieldset>
      <legend>Lines</legend>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input aria-label="Description" {...register(`lines.${index}.description`, { required: true })} />
          <input
            aria-label="Quantity"
            type="number"
            {...register(`lines.${index}.quantity`, { valueAsNumber: true, min: 1 })}
          />
          <button
            type="button"
            onClick={() => {
              remove(index)
            }}
          >
            Remove line
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          append({ description: '', quantity: 1 })
        }}
      >
        Add line
      </button>
    </fieldset>
  )
}
