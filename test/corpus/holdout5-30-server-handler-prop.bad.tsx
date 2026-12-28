// @path src/app/notifications/page.tsx
// @why A Server Component attaches an event handler to an element, which fails at render time.
type Notification = {
  id: string
  title: string
}

async function getNotifications() {
  const res = await fetch('https://api.example.com/notifications', {
    cache: 'no-store',
  })
  if (!res.ok) throw new Error('Failed to load notifications')
  return (await res.json()) as Notification[]
}

export default async function NotificationsPage() {
  const notifications = await getNotifications()

  return (
    <ul>
      {notifications.map((item) => (
        <li key={item.id}>
          {item.title}
          <button type="button" onClick={() => console.log(item.id)}> {/* BAD */}
            Dismiss
          </button>
        </li>
      ))}
    </ul>
  )
}
