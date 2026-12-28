// @path src/app/blog/[slug]/page.tsx
// @why params is a promise since Next.js 15, so the slug read here is undefined at runtime.
import { notFound } from 'next/navigation'

interface Post {
  title: string
  body: string
}

declare function getPost(slug: string): Promise<Post | null>

export default async function BlogPostPage({ params }: { params: { slug: string } }) { // BAD
  const post = await getPost(params.slug)
  if (post === null) {
    notFound()
  }

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  )
}
