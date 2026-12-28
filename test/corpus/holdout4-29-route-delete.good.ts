// @path src/app/api/comments/[commentId]/route.ts
// @why A DELETE handler changes data after it checks the session and the owner.
import { NextResponse } from 'next/server'

interface Comment {
  id: string
  authorId: string
}

declare function getSession(): Promise<{ userId: string, role: 'member' | 'moderator' } | null>
declare const comments: {
  findById(id: string): Promise<Comment | null>
  remove(id: string): Promise<void>
}

interface RouteContext {
  params: Promise<{ commentId: string }>
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  }

  const { commentId } = await params
  const comment = await comments.findById(commentId)
  if (!comment) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const mayDelete = comment.authorId === session.userId || session.role === 'moderator'
  if (!mayDelete) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  }

  await comments.remove(comment.id)
  return new NextResponse(null, { status: 204 })
}
