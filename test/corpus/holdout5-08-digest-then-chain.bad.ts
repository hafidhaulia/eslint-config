// @path src/jobs/send-digest.ts
// @why The inner promise in then is not returned, so the chain resolves before the digest is sent.
export type Member = {
  id: string
  email: string
}

export type Directory = {
  activeMembers: () => Promise<Member[]>
}

export type Digest = {
  sendTo: (emails: string[]) => Promise<void>
}

export function sendDigest(directory: Directory, digest: Digest) {
  return directory
    .activeMembers()
    .then((members) => {
      const emails = members.map((member) => member.email)
      digest.sendTo(emails) // BAD
    })
    .then(() => ({ status: 'sent' as const }))
    .catch((error: unknown) => {
      console.error('Digest failed', error)
      throw error
    })
}
