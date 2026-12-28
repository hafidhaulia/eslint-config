// @path src/lib/audit/record-view.ts
// @why Fire-and-forget is deliberate here and the rejection is handled with void and catch.
declare const db: {
  auditLog: { create: (args: { actorId: string, action: string }) => Promise<void> }
}

declare const logger: {
  warn: (message: string, context: Record<string, unknown>) => void
}

export function recordView(actorId: string, paymentId: string): void {
  void db.auditLog
    .create({ actorId, action: `payment.viewed:${paymentId}` })
    .catch((error: unknown) => {
      logger.warn('audit write failed', { actorId, paymentId, error })
    })
}

export function recordExport(actorId: string, rowCount: number): void {
  void db.auditLog
    .create({ actorId, action: `payments.exported:${String(rowCount)}` })
    .catch((error: unknown) => {
      logger.warn('audit write failed', { actorId, rowCount, error })
    })
}
