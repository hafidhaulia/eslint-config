// @path src/app/posts/actions.ts
// @why Authorizes, validates, writes, then redirects outside the try block.
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>
declare const db: {
  post: { create: (args: { data: { authorId: string, body: string, title: string } }) => Promise<{ id: string }> }
}

const postSchema = z.object({
  body: z.string().min(1, 'Write something'),
  title: z.string().trim().min(1, 'Title is required').max(120),
})

export interface PostFormState {
  errors?: { body?: string[], title?: string[] }
  message?: string
}

export async function createPost(_previousState: PostFormState, formData: FormData): Promise<PostFormState> {
  const session = await getSession()
  if (!session) {
    redirect('/login')
  }

  const parsed = postSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors }
  }

  let postId: string
  try {
    const post = await db.post.create({ data: { ...parsed.data, authorId: session.userId } })
    postId = post.id
  } catch (error) {
    console.error('Could not create the post', error)
    return { message: 'Could not save the post. Try again.' }
  }

  revalidatePath('/posts')
  redirect(`/posts/${postId}`)
}
