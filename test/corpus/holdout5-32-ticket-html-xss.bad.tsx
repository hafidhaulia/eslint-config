// @path src/components/ticket-message.tsx
// @why Customer supplied HTML is injected without sanitizing.
type Message = {
  id: string
  from: string
  htmlBody: string
  receivedAt: string
}

export function TicketMessage({ message }: { message: Message }) {
  return (
    <article>
      <header>
        <strong>{message.from}</strong>
        <time dateTime={message.receivedAt}>{message.receivedAt}</time>
      </header>
      <div dangerouslySetInnerHTML={{ __html: message.htmlBody }} /> {/* BAD */}
    </article>
  )
}
