// @path src/lib/pm.ts
// @why postMessage to any origin
export function send(token: string): void {
  window.parent.postMessage({ token }, '*') // BAD
}
