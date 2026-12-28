// @path src/server/customers/search-customers.ts
// @why The search term is put in the SQL text, so a user can inject SQL.
interface CustomerRow {
  id: string
  email: string
  company: string | null
}

declare const prisma: {
  $queryRawUnsafe<T>(query: string, ...values: unknown[]): Promise<T>
}

declare function requireAdmin(): Promise<{ id: string }>

export interface SearchOptions {
  term: string
  limit?: number
}

export async function searchCustomers({ term, limit = 25 }: SearchOptions) {
  await requireAdmin()

  const trimmed = term.trim()
  if (trimmed.length < 2) {
    return []
  }

  const rows = await prisma.$queryRawUnsafe<CustomerRow[]>(
    `select id, email, company from customers where email ilike '%${trimmed}%' limit $1`, // BAD
    Math.min(limit, 100),
  )

  return rows.map(row => ({ id: row.id, label: row.company ?? row.email }))
}
