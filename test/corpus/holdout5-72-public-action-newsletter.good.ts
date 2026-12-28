// @path src/app/newsletter/actions.ts
// @why A public signup action needs no session and validates its input.
'use server'

import { z } from 'zod'

declare function addSubscriber(email: string): Promise<void>

const schema = z.object({ email: z.email() })

export type SubscribeState = { message: string }

export async function subscribe(
  _previous: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const parsed = schema.safeParse({ email: formData.get('email') })

  if (!parsed.success) {
    return { message: 'Enter a valid email address' }
  }

  await addSubscriber(parsed.data.email)

  return { message: 'Check your inbox to confirm' }
}
