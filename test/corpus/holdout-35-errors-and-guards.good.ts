// @path src/lib/import/import-contacts.ts
// @why Keeps the error cause, narrows unknown errors and reports every failed item of allSettled.
interface Contact {
  email: string
  name: string
}

interface ImportResult {
  failed: { email: string, reason: string }[]
  imported: number
}

declare function saveContact(contact: Contact): Promise<void>
declare function readContacts(fileId: string): Promise<Contact[]>

export class ImportError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ImportError'
  }
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function importContacts(fileId: string): Promise<ImportResult> {
  let contacts: Contact[]
  try {
    contacts = await readContacts(fileId)
  } catch (error) {
    throw new ImportError(`Could not read file ${fileId}`, { cause: error })
  }

  const results = await Promise.allSettled(contacts.map(contact => saveContact(contact)))
  const failed = results.flatMap((result, index) =>
    result.status === 'rejected'
      ? [{ email: contacts[index]?.email ?? 'unknown', reason: toMessage(result.reason) }]
      : [])

  return { failed, imported: results.length - failed.length }
}
