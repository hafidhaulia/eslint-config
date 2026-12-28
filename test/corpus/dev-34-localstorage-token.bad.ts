// @path src/lib/auth.ts
// @why A token in localStorage can be stolen with XSS
export function save(token: string): void {
  localStorage.setItem('token', token) // BAD
}
