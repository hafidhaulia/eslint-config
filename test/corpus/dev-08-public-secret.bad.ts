// @path src/lib/env.ts
// @why A secret with NEXT_PUBLIC_ goes to the browser
export const secret = process.env.NEXT_PUBLIC_API_SECRET // BAD
