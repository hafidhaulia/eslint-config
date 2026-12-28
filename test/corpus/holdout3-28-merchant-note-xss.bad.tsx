// @path src/components/dispute-message.tsx
// @why Customer-supplied text is injected as HTML, which allows script injection.
interface Dispute {
  id: string
  customerName: string
  message: string
  createdAt: string
}

export function DisputeMessage({ dispute }: { dispute: Dispute }) {
  return (
    <article>
      <header>
        <h3>{dispute.customerName}</h3>
        <time dateTime={dispute.createdAt}>{dispute.createdAt}</time>
      </header>
      <div
        className="message"
        dangerouslySetInnerHTML={{ __html: dispute.message.replaceAll('\n', '<br />') }} // BAD
      />
    </article>
  )
}
