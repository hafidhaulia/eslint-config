// @path src/app/products/page.tsx
// @why Node fetch cannot resolve a relative URL, so this Server Component throws on every request.
import { z } from 'zod'

const productsSchema = z.array(z.object({ id: z.string(), name: z.string() }))

export default async function ProductsPage() {
  const response = await fetch('/api/products') // BAD
  if (!response.ok) {
    throw new Error(`Product request failed with ${response.status}`)
  }
  const products = productsSchema.parse(await response.json())

  return (
    <ul>
      {products.map(product => <li key={product.id}>{product.name}</li>)}
    </ul>
  )
}
