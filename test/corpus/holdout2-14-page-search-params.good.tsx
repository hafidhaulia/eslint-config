// @path src/app/customers/page.tsx
// @why The page streams a list that depends on validated search params.
import Link from 'next/link'
import { Suspense } from 'react'
import { z } from 'zod'

type Customer = { id: string, name: string }

declare function requireUser(): Promise<{ id: string }>
declare function listCustomers(params: { query: string, page: number }): Promise<Customer[]>

const searchParamsSchema = z.object({
  query: z.string().catch(''),
  page: z.coerce.number().int().min(1).catch(1),
})

async function CustomerList({ query, page }: { query: string, page: number }) {
  const customers = await listCustomers({ query, page })

  if (customers.length === 0) {
    return <p>No customers found.</p>
  }

  return (
    <ul>
      {customers.map(customer => (
        <li key={customer.id}>
          <Link href={`/customers/${customer.id}`}>{customer.name}</Link>
        </li>
      ))}
    </ul>
  )
}

type CustomersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function CustomersPage({ searchParams }: CustomersPageProps) {
  await requireUser()
  const { query, page } = searchParamsSchema.parse(await searchParams)

  return (
    <main>
      <h1>Customers</h1>
      <Suspense key={`${query}-${page}`} fallback={<p>Loading customers…</p>}>
        <CustomerList query={query} page={page} />
      </Suspense>
    </main>
  )
}
