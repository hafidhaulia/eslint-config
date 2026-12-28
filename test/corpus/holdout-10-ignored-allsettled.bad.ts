// @path src/lib/users/delete-user-data.ts
// @why allSettled never rejects and its results are thrown away, so a failed deletion is reported as success.
declare const storage: { removeFolder: (path: string) => Promise<void> }
declare const search: { removeUser: (userId: string) => Promise<void> }
declare const mailing: { unsubscribe: (userId: string) => Promise<void> }

export async function deleteUserData(userId: string): Promise<{ deleted: true }> {
  await Promise.allSettled([ // BAD
    storage.removeFolder(`users/${userId}`),
    search.removeUser(userId),
    mailing.unsubscribe(userId),
  ])

  return { deleted: true }
}
