// @path src/lib/reports/build-report.ts
// @why A throw inside an async executor never rejects the outer promise, so the caller waits forever.
interface Row {
  id: string
  total: number
}

declare function loadRows(reportId: string): Promise<Row[]>

export function buildReport(reportId: string): Promise<string> {
  return new Promise(async (resolve) => { // BAD
    const rows = await loadRows(reportId)
    const lines = rows.map(row => `${row.id},${row.total}`)
    resolve(lines.join('\n'))
  })
}
