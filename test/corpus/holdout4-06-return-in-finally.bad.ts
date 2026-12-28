// @path src/server/reports/run-report.ts
// @why A return inside finally replaces the thrown error, so a failed report query looks like a normal result.
interface Connection {
  query(sql: string, params: readonly unknown[]): Promise<{ rowCount: number }>
  release(): void
}

interface Pool {
  connect(): Promise<Connection>
}

interface ReportResult {
  name: string
  rows: number
}

export async function refreshSalesReport(pool: Pool, day: string): Promise<ReportResult> {
  const connection = await pool.connect()
  let rows = 0

  try {
    const result = await connection.query(
      'insert into sales_report select * from sales where day = $1',
      [day],
    )
    rows = result.rowCount
  }
  finally {
    connection.release()
    return { name: `sales-${day}`, rows } // BAD
  }
}
