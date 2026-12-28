// @path src/components/dashboard/top-customers.tsx
// @why sort changes the array of the parent in place during render, so other lists change order too.
type Customer = { id: string, name: string, revenueCents: number }

type TopCustomersProps = {
  customers: Customer[]
  limit?: number
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function TopCustomers({ customers, limit = 5 }: TopCustomersProps) {
  const topCustomers = customers
    .sort((a, b) => b.revenueCents - a.revenueCents) // BAD
    .slice(0, limit)

  return (
    <section>
      <h2>Top customers</h2>
      <ol>
        {topCustomers.map(customer => (
          <li key={customer.id}>
            <span>{customer.name}</span>
            <span>{currency.format(customer.revenueCents / 100)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
