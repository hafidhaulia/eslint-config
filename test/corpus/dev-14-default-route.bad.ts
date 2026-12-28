// @path src/app/api/x/route.ts
// @why A route handler must export HTTP methods, not a default
export default function handler(): Response { // BAD
  return Response.json({ ok: true })
}
