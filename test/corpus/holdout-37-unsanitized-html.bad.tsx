// @path src/components/comment-body.tsx
// @why Comment HTML written by users is injected without sanitizing, which is stored XSS.
interface UserComment {
  authorName: string
  html: string
}

export function CommentBody({ comment }: { comment: UserComment }) {
  return (
    <article>
      <h3>{comment.authorName}</h3>
      <div dangerouslySetInnerHTML={{ __html: comment.html }} /> {/* BAD */}
    </article>
  )
}
