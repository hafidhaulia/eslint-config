// @path src/components/plan-json-ld.tsx
// @why The JSON-LD script escapes the less-than sign, as the Next.js docs recommend.
type Plan = {
  name: string
  description: string
}

export function PlanJsonLd({ plan }: { plan: Plan }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: plan.name,
    description: plan.description,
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
