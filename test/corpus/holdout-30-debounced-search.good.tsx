// @path src/components/search-box.tsx
// @why Syncs an input to the URL with a debounced handler and a transition, and clears the timer on unmount.
'use client'

import type { ChangeEvent } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useTransition } from 'react'

export function SearchBox({ placeholder = 'Search' }: { placeholder?: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { replace } = useRouter()
  const [isPending, startTransition] = useTransition()
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const term = event.target.value

    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams)
      params.delete('page')
      if (term) {
        params.set('query', term)
      } else {
        params.delete('query')
      }
      startTransition(() => {
        replace(`${pathname}?${params.toString()}`)
      })
    }, 300)
  }

  return (
    <input
      type="search"
      aria-busy={isPending}
      aria-label={placeholder}
      placeholder={placeholder}
      defaultValue={searchParams.get('query') ?? ''}
      onChange={handleChange}
    />
  )
}
