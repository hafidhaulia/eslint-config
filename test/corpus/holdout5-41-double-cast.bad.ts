// @path src/lib/onboarding/to-profile.ts
// @why A double cast through unknown fakes a complete profile from a partial draft.
export type Profile = {
  fullName: string
  company: string
  timezone: string
}

export type Draft = {
  fullName?: string
  company?: string
}

export function mergeDraft(saved: Draft, incoming: Draft): Draft {
  return { ...saved, ...incoming }
}

export function toProfile(saved: Draft, incoming: Draft): Profile {
  const merged = mergeDraft(saved, incoming)

  return merged as unknown as Profile // BAD
}

export function greeting(profile: Profile) {
  return `Welcome ${profile.fullName} from ${profile.company}`
}
