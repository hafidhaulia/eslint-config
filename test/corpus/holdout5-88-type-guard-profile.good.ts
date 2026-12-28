// @path src/lib/onboarding/to-profile.ts
// @why A real check narrows the draft, and as const is not an unsafe cast.
export const steps = ['name', 'company', 'timezone'] as const

export type Profile = {
  fullName: string
  company: string
  timezone: string
}

export type Draft = Partial<Profile>

function isComplete(draft: Draft): draft is Profile {
  return Boolean(draft.fullName && draft.company && draft.timezone)
}

export function toProfile(draft: Draft): Profile {
  if (!isComplete(draft)) {
    throw new Error('Onboarding is not complete')
  }

  return draft
}
