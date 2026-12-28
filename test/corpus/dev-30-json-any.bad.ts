// @path src/app/api/x/route.ts
// @why The body of a request is used without a check
export async function POST(request: Request): Promise<Response> {
  const body: { id: string } = await request.json() // BAD
  return Response.json({ id: body.id })
}
