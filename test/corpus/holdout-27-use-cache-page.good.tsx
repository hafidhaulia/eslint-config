// @path src/app/docs/[slug]/page.tsx
// @why Uses the 'use cache' directive with a tag and lifetime, and prerenders known slugs.
import { cacheLife, cacheTag } from 'next/cache'
import { notFound } from 'next/navigation'
import { z } from 'zod'

const docSchema = z.object({ body: z.string(), slug: z.string(), title: z.string() })

const CMS_URL = 'https://cms.example.com/docs'

async function getDoc(slug: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('docs', `doc-${slug}`)

  const response = await fetch(`${CMS_URL}/${encodeURIComponent(slug)}`)
  if (response.status === 404) {
    return null
  }
  if (!response.ok) {
    throw new Error(`CMS answered with ${response.status}`)
  }
  return docSchema.parse(await response.json())
}

export async function generateStaticParams() {
  const response = await fetch(CMS_URL)
  if (!response.ok) {
    throw new Error(`CMS answered with ${response.status}`)
  }
  const docs = z.array(docSchema.pick({ slug: true })).parse(await response.json())

  return docs.map(({ slug }) => ({ slug }))
}

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getDoc(slug)
  if (!doc) {
    notFound()
  }

  return (
    <article>
      <h1>{doc.title}</h1>
      <p>{doc.body}</p>
    </article>
  )
}
