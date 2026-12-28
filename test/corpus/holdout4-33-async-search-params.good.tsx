// @path src/app/shop/page.tsx
// @why The server component awaits searchParams and loads its data in parallel.
import Link from 'next/link'

interface Product {
  id: string
  title: string
}

declare function searchProducts(query: string, category: string | undefined): Promise<Product[]>
declare function listCategories(): Promise<{ slug: string, label: string }[]>

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const query = first(params.q) ?? ''
  const category = first(params.category)

  const [products, categories] = await Promise.all([
    searchProducts(query, category),
    listCategories(),
  ])

  return (
    <main>
      <h1>Shop</h1>
      <nav aria-label="Categories">
        {categories.map(item => (
          <Link key={item.slug} href={{ pathname: '/shop', query: { category: item.slug } }}>
            {item.label}
          </Link>
        ))}
      </nav>
      {products.length === 0
        ? <p>No products found.</p>
        : <ul>{products.map(product => <li key={product.id}>{product.title}</li>)}</ul>}
    </main>
  )
}
