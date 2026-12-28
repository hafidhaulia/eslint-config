// @path src/app/blog/[slug]/page.tsx
// @why The page awaits params and shares one cached query with generateMetadata.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

type Post = { title: string, excerpt: string, paragraphs: { id: string, text: string }[], publishedAt: Date }
type PageProps = { params: Promise<{ slug: string }> }

declare const db: {
  post: { findUnique: (args: { where: { slug: string } }) => Promise<Post | null> }
}

const getPost = cache(async (slug: string) => db.post.findUnique({ where: { slug } }))

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    return { title: 'Post not found' }
  }

  return { title: post.title, description: post.excerpt }
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <article>
      <h1>{post.title}</h1>
      <time dateTime={post.publishedAt.toISOString()}>
        {post.publishedAt.toISOString().slice(0, 10)}
      </time>
      {post.paragraphs.map(paragraph => <p key={paragraph.id}>{paragraph.text}</p>)}
    </article>
  )
}
