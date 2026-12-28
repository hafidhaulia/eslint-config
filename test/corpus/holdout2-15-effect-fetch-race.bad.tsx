// @path src/components/search/product-search.tsx
// @why A slow response for an older query can arrive last and replace the newer results.
'use client'

import { useEffect, useState } from 'react'

type Product = { id: string, name: string }

declare function searchProducts(query: string): Promise<Product[]>

export function ProductSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Product[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    searchProducts(query)
      .then((products) => {
        setResults(products) // BAD
        setFailed(false)
      })
      .catch(() => {
        setFailed(true)
      })
  }, [query])

  return (
    <div>
      <input
        type="search"
        aria-label="Search products"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
        }}
      />
      {failed && <p role="alert">Search is not available.</p>}
      <ul>
        {results.map(product => <li key={product.id}>{product.name}</li>)}
      </ul>
    </div>
  )
}
