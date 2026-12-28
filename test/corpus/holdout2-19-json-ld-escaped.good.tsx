// @path src/components/seo/product-json-ld.tsx
// @why The JSON is built on the server and "<" is escaped, as the Next.js docs recommend.
type Product = {
  name: string
  description: string
  imageUrl: string
  priceCents: number
  currency: string
}

export function ProductJsonLd({ product }: { product: Product }) {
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
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  )
}
