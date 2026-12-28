// @path src/server/db/with-transaction.ts
// @why finally only releases the connection, and the catch throws the first error again. Looks like the return-in-finally bug.
interface Connection {
  query(sql: string, params?: readonly unknown[]): Promise<{ rowCount: number }>
  release(): void
}

interface Pool {
  connect(): Promise<Connection>
}

export async function withTransaction<T>(
  pool: Pool,
  work: (connection: Connection) => Promise<T>,
): Promise<T> {
  const connection = await pool.connect()

  try {
    await connection.query('begin')
    const result = await work(connection)
    await connection.query('commit')
    return result
  }
  catch (error) {
    await connection.query('rollback')
    throw error
  }
  finally {
    connection.release()
  }
}

export function moveStock(pool: Pool, sku: string, from: string, to: string, quantity: number) {
  return withTransaction(pool, async (connection) => {
    const taken = await connection.query(
      'update stock set quantity = quantity - $1 where sku = $2 and warehouse = $3 and quantity >= $1',
      [quantity, sku, from],
    )
    if (taken.rowCount === 0) {
      throw new Error(`Not enough stock of ${sku} in ${from}`)
    }
    await connection.query(
      'update stock set quantity = quantity + $1 where sku = $2 and warehouse = $3',
      [quantity, sku, to],
    )
  })
}
