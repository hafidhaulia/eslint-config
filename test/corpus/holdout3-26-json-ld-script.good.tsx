// @path src/app/products/[slug]/product-json-ld.tsx
// @why The JSON-LD pattern from the Next.js docs escapes the less-than sign before injecting.
interface Product {
  name: string
  description: string
  priceCents: number
  currency: string
}

export function ProductJsonLd({ product }: { product: Product }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    offers: {
      '@type': 'Offer',
      price: (product.priceCents / 100).toFixed(2),
      priceCurrency: product.currency,
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replaceAll('<', '\\u003c'),
      }}
    />
  )
}
