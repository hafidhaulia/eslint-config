// @path src/components/comments/comment-thread.tsx
// @why useOptimistic shows the new comment at once, and React drops it when the action ends.
'use client'

import { useOptimistic, useRef } from 'react'

type Comment = { id: string, text: string, pending?: boolean }

type CommentThreadProps = {
  comments: Comment[]
  addComment: (text: string) => Promise<void>
}

export function CommentThread({ comments, addComment }: CommentThreadProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const [optimisticComments, addOptimisticComment] = useOptimistic(
    comments,
    (current, text: string) => [...current, { id: `pending-${current.length}`, text, pending: true }],
  )

  async function handleSubmit(formData: FormData) {
    const text = formData.get('text')
    if (typeof text !== 'string' || text.trim() === '') {
      return
    }

    formRef.current?.reset()
    addOptimisticComment(text)
    await addComment(text)
  }

  return (
    <section>
      <ul>
        {optimisticComments.map(comment => (
          <li key={comment.id} aria-busy={comment.pending}>{comment.text}</li>
        ))}
      </ul>
      <form ref={formRef} action={handleSubmit}>
        <input name="text" aria-label="Comment" required />
        <button type="submit">Post</button>
      </form>
    </section>
  )
}
