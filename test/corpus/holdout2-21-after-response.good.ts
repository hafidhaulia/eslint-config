// @path src/app/api/feedback/route.ts
// @why The analytics call runs in after(), so it is not lost and does not delay the response.
import { after, NextResponse } from 'next/server'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>
declare function saveFeedback(input: { userId: string, message: string }): Promise<{ id: string }>
declare const analytics: {
  track: (event: string, properties: Record<string, string>) => Promise<void>
}

const feedbackSchema = z.object({ message: z.string().trim().min(1).max(2_000) })

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = feedbackSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid message' }, { status: 400 })
  }

  const feedback = await saveFeedback({ userId: session.userId, message: parsed.data.message })

  after(async () => {
    await analytics.track('feedback_sent', { feedbackId: feedback.id })
  })

  return NextResponse.json({ id: feedback.id }, { status: 201 })
}
