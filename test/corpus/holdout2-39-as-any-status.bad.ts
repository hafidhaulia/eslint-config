// @path src/app/api/tickets/[id]/route.ts
// @why The cast to any lets every string from the client into a column that allows three values.
import { NextResponse } from 'next/server'
import { z } from 'zod'

type TicketStatus = 'open' | 'waiting' | 'closed'
type Ticket = { id: string, status: TicketStatus }

declare function requireAgent(): Promise<{ id: string }>
declare const db: {
  ticket: {
    update: (args: { where: { id: string }, data: { status: TicketStatus, updatedById: string } }) => Promise<Ticket>
  }
}

const bodySchema = z.object({ status: z.string() })

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const agent = await requireAgent()
  const { id } = await params
  const body = bodySchema.safeParse(await request.json())

  if (!body.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const ticket = await db.ticket.update({
    where: { id },
    data: { status: body.data.status as any, updatedById: agent.id }, // BAD
  })

  return NextResponse.json({ ticket })
}
