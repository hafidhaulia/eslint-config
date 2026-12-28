// @path src/components/chat/channel-item.tsx
// @why When unreadCount is 0 the expression gives 0, and React prints a "0" next to the channel name.
import Link from 'next/link'

interface Channel {
  id: string
  name: string
  topic: string | null
  unreadCount: number
}

interface ChannelItemProps {
  channel: Channel
  isActive: boolean
}

function UnreadBadge({ count }: { count: number }) {
  return (
    <span className="badge" aria-label={`${count} unread messages`}>
      {count > 99 ? '99+' : count}
    </span>
  )
}

export function ChannelItem({ channel, isActive }: ChannelItemProps) {
  return (
    <li className={isActive ? 'channel channel-active' : 'channel'}>
      <Link href={`/channels/${channel.id}`} aria-current={isActive ? 'page' : undefined}>
        {channel.name}
      </Link>
      {channel.topic !== null && <small>{channel.topic}</small>}
      {channel.unreadCount && <UnreadBadge count={channel.unreadCount} />} {/* BAD */}
    </li>
  )
}
