// @path src/server/chat/notify-members.ts
// @why The map callback returns each promise, so Promise.all waits for all of them. Looks like the braces-without-return bug.
interface Member {
  id: string
  email: string
  muted: boolean
}

interface Mailer {
  send(message: { to: string, subject: string, text: string }): Promise<{ messageId: string }>
}

export async function notifyMembers(mailer: Mailer, members: readonly Member[], channel: string) {
  const recipients = members.filter(member => !member.muted)

  const receipts = await Promise.all(
    recipients.map(async (member) => {
      const { messageId } = await mailer.send({
        to: member.email,
        subject: `New messages in ${channel}`,
        text: `Open ${channel} to read them.`,
      })
      return { memberId: member.id, messageId }
    }),
  )

  return new Map(receipts.map(receipt => [receipt.memberId, receipt.messageId]))
}
