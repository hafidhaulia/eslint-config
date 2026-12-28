// @path src/app/api/export/route.ts
// @why Streams a CSV export from an async generator and escapes each cell.
import { NextResponse } from 'next/server'

interface Order {
  customer: string
  id: string
  totalInCents: number
}

declare function getSession(): Promise<{ teamId: string } | null>
declare function findOrders(teamId: string, cursor?: string): Promise<{ nextCursor?: string, orders: Order[] }>

export const maxDuration = 60

function toCsvLine(cells: (number | string)[]): string {
  return `${cells.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(',')}\n`
}

async function* exportOrders(teamId: string): AsyncGenerator<string> {
  yield toCsvLine(['id', 'customer', 'total'])

  let cursor: string | undefined
  do {
    const page = await findOrders(teamId, cursor)
    for (const order of page.orders) {
      yield toCsvLine([order.id, order.customer, (order.totalInCents / 100).toFixed(2)])
    }
    cursor = page.nextCursor
  } while (cursor)
}

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const lines = exportOrders(session.teamId)
  const stream = new ReadableStream<string>({
    async cancel() {
      await lines.return(undefined)
    },
    async pull(controller) {
      const { done, value } = await lines.next()
      if (done) {
        controller.close()
      } else {
        controller.enqueue(value)
      }
    },
  }).pipeThrough(new TextEncoderStream())

  return new Response(stream, {
    headers: {
      'Content-Disposition': 'attachment; filename="orders.csv"',
      'Content-Type': 'text/csv; charset=utf-8',
    },
  })
}
