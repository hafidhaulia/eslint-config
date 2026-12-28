// @path src/lib/profile/load-profile.ts
// @why The promise is returned without await inside try, so a rejection skips the catch block and the fallback never runs.
interface Profile {
  id: string
  displayName: string
}

declare function fetchProfile(userId: string): Promise<Profile>
declare function readCachedProfile(userId: string): Promise<Profile>

export async function loadProfile(userId: string): Promise<Profile> {
  try {
    return fetchProfile(userId) // BAD
  } catch (error) {
    console.error('Profile service failed, using the cached copy', error)
    return await readCachedProfile(userId)
  }
}
