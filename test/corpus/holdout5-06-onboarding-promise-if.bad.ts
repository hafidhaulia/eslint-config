// @path src/server/onboarding/create-account.ts
// @why The async check is not awaited, so the negated condition is always false and every signup is rejected as a duplicate.
export type NewAccount = {
  email: string
  name: string
}

export type Accounts = {
  exists: (email: string) => Promise<boolean>
  insert: (account: NewAccount) => Promise<{ id: string }>
}

export class DuplicateAccountError extends Error {
  constructor(email: string) {
    super(`An account for ${email} already exists`)
    this.name = 'DuplicateAccountError'
  }
}

export async function createAccount(accounts: Accounts, input: NewAccount) {
  const email = input.email.trim().toLowerCase()

  if (!accounts.exists(email)) { // BAD
    return accounts.insert({ ...input, email })
  }

  throw new DuplicateAccountError(email)
}
