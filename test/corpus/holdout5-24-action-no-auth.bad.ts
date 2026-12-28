// @path src/app/settings/api-keys/actions.ts
// @why A Server Action deletes a key without checking who is calling.
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

declare const db: {
  apiKey: {
    delete: (args: { where: { id: string } }) => Promise<void>
  }
}

const schema = z.object({ keyId: z.uuid() })

export async function revokeApiKey(formData: FormData) { // BAD
  const { keyId } = schema.parse({ keyId: formData.get('keyId') })

  await db.apiKey.delete({ where: { id: keyId } })

  revalidatePath('/settings/api-keys')
}
