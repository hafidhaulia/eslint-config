// @path src/jobs/sync-contacts.ts
// @why Awaiting inside the loop is deliberate to respect the provider rate limit.
export type Contact = { id: string; email: string }

export type Crm = {
  upsert: (contact: Contact) => Promise<void>
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
}

export async function syncContacts(crm: Crm, contacts: Contact[]) {
  let synced = 0

  for (const contact of contacts) {
    await crm.upsert(contact)
    synced += 1
    await sleep(200)
  }

  return synced
}
