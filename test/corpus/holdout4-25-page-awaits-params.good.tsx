// @path src/app/blog/[slug]/page.tsx
// @why params is awaited, and metadata and page both handle a missing post.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

interface Post {
  slug: string
  title: string
  summary: string
  paragraphs: { id: string, text: string }[]
}

declare function getPost(slug: string): Promise<Post | null>
declare function listSlugs(): Promise<string[]>

interface PostPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await listSlugs()
  return slugs.map(slug => ({ slug }))
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  return post ? { title: post.title, description: post.summary } : {}
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <article>
      <h1>{post.title}</h1>
      {post.paragraphs.map(paragraph => <p key={paragraph.id}>{paragraph.text}</p>)}
    </article>
  )
}
