// @path src/components/chat/message-bubble.tsx
// @why The message body comes from another user and is rendered as HTML, so it can run scripts.
interface Message {
  id: string
  author: string
  bodyHtml: string
  sentAt: string
}

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
}

const timeFormat = new Intl.DateTimeFormat('en', { timeStyle: 'short', timeZone: 'UTC' })

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <article className={isOwn ? 'bubble bubble-own' : 'bubble'}>
      <header>
        <strong>{message.author}</strong>
        <time dateTime={message.sentAt}>{timeFormat.format(new Date(message.sentAt))}</time>
      </header>
      <div dangerouslySetInnerHTML={{ __html: message.bodyHtml }} /> {/* BAD */}
    </article>
  )
}
