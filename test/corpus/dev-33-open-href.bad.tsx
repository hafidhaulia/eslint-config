// @path src/components/a.tsx
// @why A URL of a user can be javascript:
export function A({ code }: { code: string }) {
  return <a href={`javascript:${code}`}>x</a> // BAD
}
