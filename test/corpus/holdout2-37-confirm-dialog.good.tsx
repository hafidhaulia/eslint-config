// @path src/components/ui/confirm-dialog.tsx
// @why The effect keeps the native dialog in step with the open prop.
'use client'

import type { ReactNode } from 'react'
import { useEffect, useId, useRef } from 'react'

type ConfirmDialogProps = {
  open: boolean
  title: string
  children: ReactNode
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ open, title, children, onConfirm, onClose }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    if (open && !dialog.open) {
      dialog.showModal()
    }
    else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      <div>{children}</div>
      <footer>
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="button" onClick={onConfirm}>Confirm</button>
      </footer>
    </dialog>
  )
}
