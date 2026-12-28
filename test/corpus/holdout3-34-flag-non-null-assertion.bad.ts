// @path src/lib/flags/get-rollout.ts
// @why The non-null assertion hides that a flag may be missing, which crashes at runtime.
export interface FeatureFlag {
  key: string
  enabled: boolean
  rolloutPercent: number
}

declare const flagStore: {
  list: () => Promise<FeatureFlag[]>
}

function bucketFor(userId: string): number {
  let hash = 0
  for (const char of userId) {
    hash = (hash * 31 + char.charCodeAt(0)) % 100
  }
  return hash
}

export async function isEnabled(key: string, userId: string): Promise<boolean> {
  const flags = await flagStore.list()
  const flag = flags.find(candidate => candidate.key === key)!  // BAD

  return flag.enabled && bucketFor(userId) < flag.rolloutPercent
}
