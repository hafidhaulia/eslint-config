// @path src/components/refund-form.tsx
// @why react-hook-form with zod validation and a handled submit promise.
'use client'

import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({
  reason: z.string().min(3, 'Give a short reason'),
})

type Values = z.infer<typeof schema>

export function RefundForm({ onRefund }: { onRefund: (values: Values) => Promise<void> }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ defaultValues: { reason: '' } })

  async function submit(values: Values) {
    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      setError('reason', { message: parsed.error.issues.at(0)?.message ?? 'Invalid reason' })
      return
    }

    try {
      await onRefund(parsed.data)
    }
    catch {
      setError('root', { message: 'Refund failed, try again' })
    }
  }

  return (
    <form onSubmit={event => void handleSubmit(submit)(event)}>
      <label htmlFor="reason">Reason</label>
      <input id="reason" {...register('reason')} />
      {errors.reason && <p role="alert">{errors.reason.message}</p>}
      {errors.root && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting}>Refund</button>
    </form>
  )
}
