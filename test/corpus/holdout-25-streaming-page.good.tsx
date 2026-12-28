// @path src/app/dashboard/page.tsx
// @why Starts requests in parallel and streams async Server Components through Suspense.
import { Suspense } from 'react'

interface Activity {
  createdAt: Date
  id: string
  text: string
}

declare function getRevenue(): Promise<number>
declare function getRecentActivity(limit: number): Promise<Activity[]>

const currency = new Intl.NumberFormat('en-US', { currency: 'USD', style: 'currency' })

async function Revenue({ revenuePromise }: { revenuePromise: Promise<number> }) {
  const revenue = await revenuePromise

  return <p>{currency.format(revenue)}</p>
}

async function RecentActivity() {
  const activities = await getRecentActivity(10)
  if (activities.length === 0) {
    return <p>No activity yet</p>
  }

  return (
    <ol>
      {activities.map(({ createdAt, id, text }) => (
        <li key={id}>
          <time dateTime={createdAt.toISOString()}>{createdAt.toISOString().slice(0, 10)}</time>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  )
}

export default function DashboardPage() {
  const revenuePromise = getRevenue()

  return (
    <main>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading revenue…</p>}>
        <Revenue revenuePromise={revenuePromise} />
      </Suspense>
      <Suspense fallback={<p>Loading activity…</p>}>
        <RecentActivity />
      </Suspense>
    </main>
  )
}
