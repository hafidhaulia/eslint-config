// @path src/app/posts/actions.ts
// @why The action checks the session, validates the input and limits the write to the owner.
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>
declare const db: {
  post: {
    updateMany: (args: {
      where: { id: string, authorId: string }
      data: { title: string }
    }) => Promise<{ count: number }>
  }
}

type ActionState = { ok: boolean, message: string }

const renamePostSchema = z.object({
  postId: z.uuid(),
  title: z.string().trim().min(1).max(120),
})

export async function renamePost(_state: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession()
  if (!session) {
    return { ok: false, message: 'Sign in to rename this post.' }
  }

  const parsed = renamePostSchema.safeParse({
    postId: formData.get('postId'),
    title: formData.get('title'),
  })
  if (!parsed.success) {
    return { ok: false, message: 'Enter a title of 1 to 120 characters.' }
  }

  const { count } = await db.post.updateMany({
    where: { id: parsed.data.postId, authorId: session.userId },
    data: { title: parsed.data.title },
  })
  if (count === 0) {
    return { ok: false, message: 'Post not found.' }
  }

  revalidatePath('/posts')
  return { ok: true, message: 'Post renamed.' }
}
