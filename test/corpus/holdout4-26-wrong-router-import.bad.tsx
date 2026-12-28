// @path src/app/shop/_components/sort-select.tsx
// @why next/router does not work in the App Router, so the component throws "NextRouter was not mounted".
'use client'

import { useRouter } from 'next/router' // BAD

const options = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Lowest price' },
  { value: 'price-desc', label: 'Highest price' },
] as const

type SortValue = (typeof options)[number]['value']

export function SortSelect({ current, category }: { current: SortValue, category: string }) {
  const router = useRouter()

  const handleChange = (value: string) => {
    const params = new URLSearchParams({ category, sort: value })
    void router.push(`/shop?${params.toString()}`)
  }

  return (
    <label>
      Sort by
      <select value={current} onChange={event => handleChange(event.target.value)}>
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
