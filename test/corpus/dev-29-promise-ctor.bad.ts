// @path src/lib/a.ts
// @why An async promise executor loses its errors
export const load = (): Promise<number> => new Promise(async (resolve) => { // BAD
  const response = await fetch('/x')
  resolve(response.status)
})
