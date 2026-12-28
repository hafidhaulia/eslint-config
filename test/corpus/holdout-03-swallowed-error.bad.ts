// @path src/lib/customers/list-customers.ts
// @why A database outage is turned into an empty list with no log, so callers cannot tell it from no customers.
interface Customer {
  id: string
  name: string
}

declare const db: {
  customer: { findMany: (args: { where: { teamId: string } }) => Promise<Customer[]> }
}

export async function listCustomers(teamId: string): Promise<Customer[]> {
  try {
    return await db.customer.findMany({ where: { teamId } })
  } catch { // BAD
    return []
  }
}
