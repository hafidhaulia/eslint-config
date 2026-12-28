// @path src/app/[id]/page.tsx
// @why params is a promise since Next.js 15
export default function Page({ params }: { params: { id: string } }) { // BAD
  return <p>{params.id}</p>
}
