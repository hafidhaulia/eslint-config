// @path src/components/confirm-dialog.tsx
// @why Syncs the native dialog element with a prop in an effect, which is a valid use of an effect.
'use client'

import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useEffect, useId, useRef } from 'react'

interface ConfirmDialogProps {
  children: ReactNode
  onCancel: () => void
  onConfirm: () => void
  open: boolean
  title: string
}

function Button({ className = '', type = 'button', ...props }: ComponentPropsWithRef<'button'>) {
  return <button type={type} className={`button ${className}`.trim()} {...props} />
}

export function ConfirmDialog({ children, onCancel, onConfirm, open, title }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) {
      return
    }
    dialog.showModal()

    return () => {
      dialog.close()
    }
  }, [open])

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onCancel={onCancel}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <Button onClick={onCancel}>Cancel</Button>
      <Button className="button-danger" onClick={onConfirm}>Confirm</Button>
    </dialog>
  )
}
