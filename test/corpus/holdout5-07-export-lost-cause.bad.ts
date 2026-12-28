// @path src/jobs/export-subscriptions.ts
// @why The new error drops the original cause, so the real failure is lost.
export type Subscription = {
  id: string
  plan: string
}

export type Bucket = {
  upload: (key: string, data: string) => Promise<void>
}

function toCsv(rows: Subscription[]) {
  return rows.map((row) => `${row.id},${row.plan}`).join('\n')
}

export async function exportSubscriptions(
  bucket: Bucket,
  rows: Subscription[],
  day: string,
) {
  try {
    await bucket.upload(`subscriptions/${day}.csv`, toCsv(rows))
  } catch (error) {
    throw new Error(`Export for ${day} failed`) // BAD
  }
}
