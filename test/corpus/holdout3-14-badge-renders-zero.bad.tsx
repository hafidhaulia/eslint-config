// @path src/components/dispute-banner.tsx
// @why A numeric condition with && renders a literal 0 when there are no disputes.
interface Dispute {
  id: string
  reason: string
}

interface Props {
  merchantName: string
  disputes: Dispute[]
}

export function DisputeBanner({ merchantName, disputes }: Props) {
  return (
    <header>
      <h1>{merchantName}</h1>
      {disputes.length && ( // BAD
        <div role="alert">
          <p>Open disputes need a response</p>
          <ul>
            {disputes.map(dispute => (
              <li key={dispute.id}>{dispute.reason}</li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
