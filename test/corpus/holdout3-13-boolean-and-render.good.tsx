// @path src/components/dispute-banner.tsx
// @why The && condition is a real boolean, so no stray 0 is rendered.
interface Dispute {
  id: string
  reason: string
}

interface Props {
  merchantName: string
  disputes: Dispute[]
}

export function DisputeBanner({ merchantName, disputes }: Props) {
  const hasDisputes = disputes.length > 0

  return (
    <header>
      <h1>{merchantName}</h1>
      {hasDisputes && (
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
