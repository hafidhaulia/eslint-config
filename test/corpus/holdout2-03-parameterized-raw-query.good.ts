// @path src/lib/customers/search-customers.ts
// @why The tagged template sends the values as query parameters, not as SQL text.
type CustomerRow = { id: string, name: string, email: string }

declare const prisma: {
  $queryRaw: <T>(query: TemplateStringsArray, ...values: unknown[]) => Promise<T>
}

type SearchOptions = {
  search: string
  page?: number
  pageSize?: number
}

export async function searchCustomers({
  search,
  page = 1,
  pageSize = 25,
}: SearchOptions): Promise<CustomerRow[]> {
  const pattern = `%${search.trim()}%`
  const offset = (page - 1) * pageSize

  return prisma.$queryRaw<CustomerRow[]>`
    SELECT id, name, email
    FROM customers
    WHERE name ILIKE ${pattern} OR email ILIKE ${pattern}
    ORDER BY name ASC
    LIMIT ${pageSize} OFFSET ${offset}
  `
}
