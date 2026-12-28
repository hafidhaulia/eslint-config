// @path src/components/comments/comment-list.tsx
// @why Comment text written by users is inserted as raw HTML, which allows stored XSS.
type Comment = {
  id: string
  authorName: string
  body: string
  createdAt: Date
}

export function CommentList({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return <p>No comments yet.</p>
  }

  return (
    <ul>
      {comments.map(comment => (
        <li key={comment.id}>
          <header>
            <strong>{comment.authorName}</strong>
            <time dateTime={comment.createdAt.toISOString()}>
              {comment.createdAt.toISOString().slice(0, 10)}
            </time>
          </header>
          <div dangerouslySetInnerHTML={{ __html: comment.body.replaceAll('\n', '<br />') }} /> {/* BAD */}
        </li>
      ))}
    </ul>
  )
}
