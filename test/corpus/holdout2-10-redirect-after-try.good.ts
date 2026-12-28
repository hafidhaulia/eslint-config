// @path src/app/invoices/new/actions.ts
// @why redirect is called after the try block, so the catch block cannot swallow it.
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUser(): Promise<{ id: string }>
declare const db: {
  invoice: {
    create: (args: { data: { customerId: string, amountCents: number, createdById: string } }) => Promise<{ id: string }>
  }
}
declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

type FormState = { error: string | null }

const invoiceSchema = z.object({
  customerId: z.uuid(),
  amount: z.coerce.number().positive().max(1_000_000),
})

export async function createInvoice(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = invoiceSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: 'Check the customer and the amount.' }
  }

  let invoiceId: string
  try {
    const invoice = await db.invoice.create({
      data: {
        customerId: parsed.data.customerId,
        amountCents: Math.round(parsed.data.amount * 100),
        createdById: user.id,
      },
    })
    invoiceId = invoice.id
  }
  catch (error) {
    logger.error('Could not create invoice', { userId: user.id, error })
    return { error: 'Could not create the invoice. Try again.' }
  }

  revalidatePath('/invoices')
  redirect(`/invoices/${invoiceId}`)
}
