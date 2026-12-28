// @path src/server/reports/top-products.ts
// @why The tagged template sends the values as parameters. Looks like SQL injection with a template string.
interface TopProductRow {
  sku: string
  title: string
  units: number
}

declare const prisma: {
  $queryRaw<T>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>
}

export interface TopProductsOptions {
  storeId: string
  from: Date
  to: Date
  limit?: number
}

export async function getTopProducts({ storeId, from, to, limit = 10 }: TopProductsOptions) {
  if (from >= to) {
    throw new RangeError('The start date must be before the end date')
  }

  return prisma.$queryRaw<TopProductRow[]>`
    select p.sku, p.title, sum(l.quantity)::int as units
    from order_lines l
    join orders o on o.id = l.order_id
    join products p on p.id = l.product_id
    where o.store_id = ${storeId}
      and o.placed_at >= ${from}
      and o.placed_at < ${to}
    group by p.sku, p.title
    order by units desc
    limit ${Math.min(limit, 100)}
  `
}
