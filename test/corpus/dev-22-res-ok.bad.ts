// @path src/lib/load.ts
// @why A failed response is read as data
export async function load(): Promise<unknown> {
  const response = await fetch('/api/x') // BAD
  return response.json()
}
