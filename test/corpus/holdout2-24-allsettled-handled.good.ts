// @path src/lib/notifications/send-reminders.ts
// @why Every rejected result is logged and counted, so a partial failure stays visible.
type Reminder = { id: string, email: string, subject: string }
type ReminderReport = { sent: number, failedIds: string[] }

declare const mailer: { send: (message: { to: string, subject: string }) => Promise<void> }
declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

export async function sendReminders(reminders: Reminder[]): Promise<ReminderReport> {
  const results = await Promise.allSettled(
    reminders.map(async (reminder) => {
      await mailer.send({ to: reminder.email, subject: reminder.subject })
    }),
  )

  const failedIds: string[] = []
  for (const [index, result] of results.entries()) {
    const reminder = reminders[index]
    if (reminder && result.status === 'rejected') {
      logger.error('Reminder failed', { reminderId: reminder.id, reason: result.reason })
      failedIds.push(reminder.id)
    }
  }

  return { sent: reminders.length - failedIds.length, failedIds }
}
