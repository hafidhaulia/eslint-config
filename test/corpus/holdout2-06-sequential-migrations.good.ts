// @path scripts/run-migrations.ts
// @why Each migration depends on the one before it, so the loop must wait for every step.
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

type Client = {
  query: (sql: string, values?: unknown[]) => Promise<{ rows: { name: string }[] }>
  end: () => Promise<void>
}

declare function createClient(connectionString: string): Promise<Client>

const MIGRATIONS_DIR = path.join(process.cwd(), 'migrations')

async function runMigrations(client: Client): Promise<number> {
  const { rows } = await client.query('SELECT name FROM migrations')
  const applied = new Set(rows.map(row => row.name))
  const files = await readdir(MIGRATIONS_DIR)
  const pending = files.filter(file => file.endsWith('.sql') && !applied.has(file)).toSorted()

  // Later migrations rely on earlier ones, so they cannot run in parallel.
  for (const file of pending) {
    const sql = await readFile(path.join(MIGRATIONS_DIR, file), 'utf8')
    await client.query(sql)
    await client.query('INSERT INTO migrations (name) VALUES ($1)', [file])
    console.log(`Applied ${file}`)
  }

  return pending.length
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not set')
}

const database = await createClient(connectionString)
try {
  const count = await runMigrations(database)
  console.log(`${count} migrations applied`)
}
finally {
  await database.end()
}
