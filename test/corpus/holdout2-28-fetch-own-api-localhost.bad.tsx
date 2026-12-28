// @path src/app/reports/page.tsx
// @why The page calls its own API on a hard-coded localhost address, which fails in every deployment.
import { z } from 'zod'

const reportsSchema = z.array(
  z.object({ id: z.string(), title: z.string(), createdAt: z.string() }),
)

async function getReports() {
  const response = await fetch('http://localhost:3000/api/reports', { cache: 'no-store' }) // BAD

  if (!response.ok) {
    throw new Error(`Could not load reports: ${response.status}`)
  }

  return reportsSchema.parse(await response.json())
}

export default async function ReportsPage() {
  const reports = await getReports()

  return (
    <main>
      <h1>Reports</h1>
      <ul>
        {reports.map(report => (
          <li key={report.id}>
            <h2>{report.title}</h2>
            <time dateTime={report.createdAt}>{report.createdAt.slice(0, 10)}</time>
          </li>
        ))}
      </ul>
    </main>
  )
}
