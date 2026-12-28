// @path src/lib/notifications/send-payout-emails.ts
// @why The settled results are dropped, so failed emails are never logged and the job always reports success.
type Payout = { id: string, recipientEmail: string, amountCents: number }

declare const mailer: {
  send: (message: { to: string, template: string, data: Record<string, string> }) => Promise<void>
}
declare const logger: { info: (message: string, context: Record<string, unknown>) => void }

function formatAmount(amountCents: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amountCents / 100)
}

export async function sendPayoutEmails(payouts: Payout[]): Promise<{ sent: number }> {
  await Promise.allSettled( // BAD
    payouts.map(payout =>
      mailer.send({
        to: payout.recipientEmail,
        template: 'payout-completed',
        data: { payoutId: payout.id, amount: formatAmount(payout.amountCents) },
      }),
    ),
  )

  logger.info('Payout emails sent', { count: payouts.length })
  return { sent: payouts.length }
}
