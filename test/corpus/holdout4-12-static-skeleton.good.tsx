// @path src/app/files/loading.tsx
// @why The placeholder rows never change order and have no state, so the index is a safe key. Looks like the index key bug.
const PLACEHOLDER_ROWS = 6

export default function FilesLoading() {
  return (
    <main aria-busy="true">
      <h1>Files</h1>
      <p role="status">Loading files</p>
      <ul aria-hidden="true">
        {Array.from({ length: PLACEHOLDER_ROWS }, (_, index) => (
          <li key={index} className="skeleton-row">
            <span className="skeleton-icon" />
            <span className="skeleton-text" />
          </li>
        ))}
      </ul>
    </main>
  )
}
