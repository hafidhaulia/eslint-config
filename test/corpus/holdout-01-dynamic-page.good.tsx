// @path src/app/products/[id]/page.tsx
// @why Awaits params, shares one cached loader between metadata and page, and handles a missing product.
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

interface Product {
  description: string
  id: string
  name: string
}

interface ProductPageProps {
  params: Promise<{ id: string }>
}

declare const db: {
  product: { findUnique: (args: { where: { id: string } }) => Promise<Product | null> }
}

const getProduct = cache(async (id: string) => db.product.findUnique({ where: { id } }))

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)

  return { title: product?.name ?? 'Product not found' }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) {
    notFound()
  }

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <Link href="/products">All products</Link>
    </main>
  )
}
