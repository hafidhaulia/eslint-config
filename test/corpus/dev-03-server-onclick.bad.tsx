// @path src/app/page.tsx
// @why An event handler in a server component
export default function Page() {
  return (
    // BAD-NEXT
    <button type="button" onClick={() => { console.warn('x') }}>Save</button>
  )
}
