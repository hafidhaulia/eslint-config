// @path src/jobs/send-digest.ts
// @why Each step of the chain returns its promise.
export type Member = { id: string; email: string }

export type Directory = {
  activeMembers: () => Promise<Member[]>
}

export type Digest = {
  sendTo: (emails: string[]) => Promise<void>
}

export function countMembers(directory: Directory) {
  return directory.activeMembers().then((members) => members.length)
}

export function sendDigest(directory: Directory, digest: Digest) {
  return directory
    .activeMembers()
    .then((members) => members.map((member) => member.email))
    .then((emails) => digest.sendTo(emails))
    .then(() => ({ status: 'sent' as const }))
}
