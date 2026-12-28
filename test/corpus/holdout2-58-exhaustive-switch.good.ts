// @path src/lib/notifications/render-notification.ts
// @why The switch covers the whole union, and the never check makes a new member a type error.
type Notification
  = | { type: 'comment', author: string, postTitle: string }
    | { type: 'follow', follower: string }
    | { type: 'payout', amountCents: number, currency: string }

type RenderedNotification = { title: string, body: string }

function assertNever(value: never): never {
  throw new Error(`Unexpected notification: ${JSON.stringify(value)}`)
}

function formatMoney(amountCents: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amountCents / 100)
}

export function renderNotification(notification: Notification): RenderedNotification {
  switch (notification.type) {
    case 'comment':
      return {
        title: 'New comment',
        body: `${notification.author} commented on "${notification.postTitle}"`,
      }
    case 'follow':
      return { title: 'New follower', body: `${notification.follower} follows you now` }
    case 'payout':
      return {
        title: 'Payout sent',
        body: `${formatMoney(notification.amountCents, notification.currency)} is on its way`,
      }
    default:
      return assertNever(notification)
  }
}
