// @path src/components/notification-badge.tsx
// @why When the list is empty the expression is the number 0, which React prints on the page.
interface AppNotification {
  id: string
  text: string
}

export function NotificationBadge({ notifications }: { notifications: AppNotification[] }) {
  return (
    <div>
      <h2>Notifications</h2>
      {notifications.length && <span>{`${notifications.length} new`}</span>} {/* BAD */}
    </div>
  )
}
