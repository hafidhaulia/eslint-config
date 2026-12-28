// @path src/app/products/[id]/_components/product-json-ld.tsx
// @why The Next.js docs use this pattern: serialized JSON with an escaped < character. Looks like unsafe HTML.
interface ProductJsonLdProps {
  product: {
    name: string
    description: string
    imageUrl: string
    priceCents: number
    currency: string
    inStock: boolean
  }
}

export function ProductJsonLd({ product }: ProductJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.name,
    'description': product.description,
    'image': product.imageUrl,
    'offers': {
      '@type': 'Offer',
      'price': (product.priceCents / 100).toFixed(2),
      'priceCurrency': product.currency,
      'availability': product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
    />
  )
}
