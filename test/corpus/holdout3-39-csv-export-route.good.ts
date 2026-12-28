// @path src/app/api/exports/payments/route.ts
// @why CSV cells are quoted and formula prefixes neutralised, with validated date filters.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { z } from 'zod'

interface Row {
  id: string
  customer: string
  amountCents: number
}

declare function requireMerchantId(request: NextRequest): Promise<string>
declare function listRows(merchantId: string, from: Date, to: Date): Promise<Row[]>

const query = z.object({
  from: z.iso.date(),
  to: z.iso.date(),
})

function cell(value: string): string {
  const safe = /^[=+@\t\r-]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export async function GET(request: NextRequest) {
  const merchantId = await requireMerchantId(request)
  const parsed = query.safeParse(Object.fromEntries(request.nextUrl.searchParams))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid date range' }, { status: 400 })
  }

  const rows = await listRows(
    merchantId,
    new Date(`${parsed.data.from}T00:00:00Z`),
    new Date(`${parsed.data.to}T23:59:59.999Z`),
  )
  const lines = rows.map(row => [row.id, row.customer, (row.amountCents / 100).toFixed(2)].map(cell).join(','))

  return new Response(['"id","customer","amount"', ...lines].join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="payments.csv"',
    },
  })
}
