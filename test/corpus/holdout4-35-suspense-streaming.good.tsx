// @path src/app/dashboard/page.tsx
// @why The async server components stream in their own Suspense boundaries. Looks like an async component that React rejects.
import { Suspense } from 'react'

interface Metric {
  id: string
  label: string
  value: number
}

declare function getMetrics(): Promise<Metric[]>
declare function getRecentOrders(limit: number): Promise<{ id: string, customer: string }[]>

const numberFormat = new Intl.NumberFormat('en')

async function Metrics() {
  const metrics = await getMetrics()
  return (
    <dl>
      {metrics.map(metric => (
        <div key={metric.id}>
          <dt>{metric.label}</dt>
          <dd>{numberFormat.format(metric.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

async function RecentOrders() {
  const orders = await getRecentOrders(5)
  return (
    <ul>
      {orders.map(order => <li key={order.id}>{order.customer}</li>)}
    </ul>
  )
}

export default function DashboardPage() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading metrics</p>}>
        <Metrics />
      </Suspense>
      <Suspense fallback={<p>Loading orders</p>}>
        <RecentOrders />
      </Suspense>
    </main>
  )
}
