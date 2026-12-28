// @path src/app/page.tsx
// @why A plain link reloads the whole app
export default function Page() {
  return <a href="/about">About</a> // BAD
}
