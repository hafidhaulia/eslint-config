// @path src/app/products/[slug]/page.tsx
// @why Since Next.js 15 params is a promise, so params.slug is undefined and every product is a 404.
import { notFound } from 'next/navigation'

type Product = { id: string, name: string, description: string }

type ProductPageProps = {
  params: { slug: string } // BAD
}

declare const db: {
  product: { findUnique: (args: { where: { slug: string } }) => Promise<Product | null> }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await db.product.findUnique({ where: { slug: params.slug } })

  if (!product) {
    notFound()
  }

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
    </main>
  )
}
